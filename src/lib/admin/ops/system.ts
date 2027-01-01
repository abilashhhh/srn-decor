import "server-only";
import { z } from "zod";
import { insert, num, one, op, str, update, type Ctx, type Op } from "@/lib/admin/core";
import { backUp, readDump, restore } from "@/lib/admin/backup";
import { Problem } from "@/lib/admin/i18n";
import { hashPassword } from "@/lib/admin/password";
import { isPermission } from "@/lib/admin/permissions";
import { settingKeys } from "@/lib/admin/settings";
import { id, optionalId, photo, required, text, yes } from "@/lib/admin/ops/fields";

/* Accounts, business details and backups. Main Admins only. */

const password = z.string().min(8, "Use at least 8 characters").max(200);
const access = {
  name: required("Enter a name", 80),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9._-]{3,30}$/, "Use 3 to 30 letters or numbers, without spaces"),
  role: z.enum(["admin", "staff"]),
  business: z.enum(["decor", "scaff", "both"]),
  permissions: z.array(z.string()).default([]).transform((list) => list.filter(isPermission)),
};

async function checkUsername(ctx: Ctx, username: string, except = 0) {
  if (await one(ctx.tx, "SELECT 1 FROM users WHERE username = ? AND id != ?", username, except)) {
    throw new Problem("That username is taken.", undefined, "username");
  }
}

/** There must always be an admin who can sign in. */
async function keepAnAdmin(ctx: Ctx) {
  if (!(await one(ctx.tx, "SELECT 1 FROM users WHERE role = 'admin' AND active = 1"))) throw new Problem("There must be at least one active Main Admin.");
}

const signOutEverywhere = (ctx: Ctx, userId: number) => ctx.tx.execute({ sql: "DELETE FROM sessions WHERE user_id = ?", args: [userId] });

export const systemOps: Record<string, Op> = {
  "user.create": op({
    record: "user",
    need: "admin",
    schema: z.object({ ...access, password, employeeId: optionalId }).transform(async ({ password: plain, ...v }) => ({ ...v, hash: await hashPassword(plain) })),
    async run(ctx, v) {
      await checkUsername(ctx, v.username);
      if (v.employeeId && (await one(ctx.tx, "SELECT 1 FROM users WHERE employee_id = ?", v.employeeId))) throw new Problem("This employee already has an account.");
      const userId = await insert(ctx.tx, "users", {
        name: v.name, username: v.username, password_hash: v.hash, role: v.role, business: v.business, permissions: JSON.stringify(v.permissions), employee_id: v.employeeId, lang: ctx.user.lang,
      });
      return { id: userId, message: "Account created.", href: `/admin/settings/users/${userId}` };
    },
  }),

  "user.update": op({
    record: "user",
    need: "admin",
    schema: z.object({ id, ...access, active: yes }),
    async run(ctx, v) {
      await checkUsername(ctx, v.username, v.id);
      if (v.id === ctx.user.id && (!v.active || v.role !== "admin")) throw new Problem("You can't switch off or demote your own account.");
      await update(ctx.tx, "users", v.id, {
        name: v.name, username: v.username, role: v.role, business: v.business, permissions: JSON.stringify(v.permissions), active: v.active ? 1 : 0,
      });
      if (!v.active) await signOutEverywhere(ctx, v.id);
      await keepAnAdmin(ctx);
      return { message: "Saved." };
    },
  }),

  "user.password": op({
    record: "user",
    need: "admin",
    schema: z.object({ id, password }).transform(async (v) => ({ id: v.id, hash: await hashPassword(v.password) })),
    async run(ctx, v) {
      await update(ctx.tx, "users", v.id, { password_hash: v.hash });
      if (v.id !== ctx.user.id) await signOutEverywhere(ctx, v.id);
      return { message: "Password changed." };
    },
  }),

  "settings.save": op({
    record: "settings",
    need: "admin",
    silent: true,
    schema: z.object({
      name: required("Enter a name", 80), address: text(300), phone: text(60), email: text(120), gstin: text(20), prefix: text(12).transform((v) => v.replace(/[^A-Za-z0-9/-]/g, "").replace(/[-/]+$/, "") || "SRN"),
      upi: text(80), bank: text(300), terms: text(600), taxRate: z.coerce.number({ error: "Check this field" }).min(0).max(50, "Check this field").transform(String),
      colour: z.string().regex(/^#[0-9a-f]{6}$/i, "Check this field"), billLang: z.enum(["en", "ml"]), photo,
    }),
    async run(ctx, v) {
      const { rows } = await ctx.tx.execute({ sql: "SELECT key, value FROM settings WHERE business = ?", args: [ctx.biz] });
      const before = Object.fromEntries(rows.map((r) => [str(r.key), str(r.value)]));
      await ctx.tx.batch(
        settingKeys.map((key) => ({
          sql: "INSERT INTO settings (business, key, value) VALUES (?, ?, ?) ON CONFLICT (business, key) DO UPDATE SET value = excluded.value",
          args: [ctx.biz, key, v[key]],
        })),
      );
      if (v.photo === "remove") await ctx.tx.execute({ sql: "DELETE FROM pictures WHERE kind = 'logo' AND ref = ?", args: [ctx.biz] });
      else if (v.photo)
        await ctx.tx.execute({
          sql: `INSERT INTO pictures (kind, ref, data, type) VALUES ('logo', ?, ?, ?)
                ON CONFLICT (kind, ref) DO UPDATE SET data = excluded.data, type = excluded.type, updated_at = strftime('%Y%m%d%H%M%f', 'now')`,
          args: [ctx.biz, v.photo.data, v.photo.type],
        });
      await ctx.log("settings.save", "settings", 0, before, { ...Object.fromEntries(settingKeys.map((key) => [key, v[key]])), ...(v.photo ? { logo: v.photo === "remove" ? "—" : "✓" } : {}) });
      return { message: "Saved." };
    },
  }),

  "backup.create": op({
    record: "backup",
    need: "admin",
    silent: true,
    schema: z.object({}),
    async run(ctx) {
      await backUp(ctx.tx, "manual", ctx.user.name);
      await ctx.log("backup.create", "backup", 0, null, {});
      return { message: "Backup made." };
    },
  }),

  // From a saved backup, or from a file downloaded earlier.
  "backup.restore": op({
    record: "backup",
    need: "admin",
    reason: true,
    silent: true,
    schema: z.object({ backup: optionalId, file: z.any().optional(), confirm: yes }).transform(async ({ file, ...v }) => ({
      ...v, file: file instanceof File && file.size > 0 ? new Uint8Array(await file.arrayBuffer()) : null,
    })),
    async run(ctx, v) {
      if (!v.confirm) throw new Problem("Tick the box to confirm.", undefined, "confirm");
      let data = v.file;
      if (v.backup) {
        const row = await one(ctx.tx, "SELECT data FROM backups WHERE id = ?", v.backup);
        data = row?.data instanceof ArrayBuffer ? new Uint8Array(row.data) : null;
      }
      if (!data) throw new Problem("Choose a backup file.");
      const content = readDump(data);
      // The records as they are now, in case this was a mistake.
      await backUp(ctx.tx, "before-restore", ctx.user.name);
      await restore(ctx.tx, content);
      await ctx.log("backup.restore", "backup", num(v.backup), null, { Date: content.madeAt });
      return { message: "Everything is back as it was in the backup.", href: "/admin" };
    },
  }),
};
