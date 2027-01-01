import "server-only";
import type { Row } from "@libsql/client";
import { z } from "zod";
import { insert, num, one, op, softDelete, str, undelete, update, type Ctx, type Op } from "@/lib/admin/core";
import { Problem } from "@/lib/admin/i18n";
import { snapshot } from "@/lib/admin/records";
import { amount, id, method, paid, pastDate, photo, required, text, time, yes } from "@/lib/admin/ops/fields";
import { today } from "@/lib/dates";

/*
 * Employees, attendance and wages. Attendance never pays anyone: it only sets
 * what the day was worth. Money handed over is recorded on its own.
 */

const fields = {
  business: z.enum(["decor", "scaff", "both"]),
  name: required("Enter a name", 80),
  nameMl: text(80),
  code: text(20),
  phone: text(30),
  address: text(300),
  joined: text(10),
  dailyWage: amount,
  notes: text(1000),
  active: yes,
  photo,
};
type Input = { business: string; name: string; nameMl: string; code: string; phone: string; address: string; joined: string; dailyWage: number; notes: string; active: boolean };
const columns = (v: Input) => ({
  business: v.business, name: v.name, name_ml: v.nameMl, code: v.code, phone: v.phone, address: v.address, joined: v.joined, daily_wage: v.dailyWage, notes: v.notes, active: v.active ? 1 : 0,
});

async function savePhoto(ctx: Ctx, employeeId: number, value: { data: Uint8Array; type: string } | "remove" | null | undefined) {
  if (value === "remove") await ctx.tx.execute({ sql: "DELETE FROM pictures WHERE kind = 'employee' AND ref = ?", args: [String(employeeId)] });
  else if (value)
    await ctx.tx.execute({
      sql: `INSERT INTO pictures (kind, ref, data, type) VALUES ('employee', ?, ?, ?)
            ON CONFLICT (kind, ref) DO UPDATE SET data = excluded.data, type = excluded.type, updated_at = strftime('%Y%m%d%H%M%f', 'now')`,
      args: [String(employeeId), value.data, value.type],
    });
}

async function worker(ctx: Ctx, employeeId: number) {
  const row = await one(ctx.tx, "SELECT * FROM employees WHERE id = ? AND business IN (?, 'both') AND deleted_at IS NULL", employeeId, ctx.biz);
  if (!row) throw new Problem("This employee wasn't found in this business.");
  return row;
}

const dayOf = (ctx: Ctx, employeeId: number, day: string) => one(ctx.tx, "SELECT * FROM attendance WHERE employee_id = ? AND date = ?", employeeId, day);

/** A day belongs to the business where the person worked. */
function sameBusiness(ctx: Ctx, row: Row | undefined) {
  if (row && row.business !== ctx.biz) throw new Problem("This day is already marked in the other business.");
}

const wageFor = (status: string, daily: number) => (status === "present" ? daily : status === "half" ? Math.round(daily / 2) : 0);

export const peopleOps: Record<string, Op> = {
  "employee.create": op({
    record: "employee",
    need: "admin",
    schema: z.object(fields),
    async run(ctx, v) {
      const employeeId = await insert(ctx.tx, "employees", columns(v));
      if (!v.code) await ctx.tx.execute({ sql: "UPDATE employees SET code = ? WHERE id = ?", args: [`SRN-${String(employeeId).padStart(3, "0")}`, employeeId] });
      await savePhoto(ctx, employeeId, v.photo);
      return { id: employeeId, message: "Employee added.", href: v.business === ctx.biz || v.business === "both" ? `/admin/employees/${employeeId}` : "/admin/employees" };
    },
  }),

  "employee.update": op({
    record: "employee",
    need: "admin",
    schema: z.object({ id, ...fields }),
    async run(ctx, v) {
      // Moving someone to the other business must still leave this page able to log it.
      if (v.business !== ctx.biz && v.business !== "both") throw new Problem("To move someone, choose both businesses first, then edit them in the other one.", undefined, "business");
      await update(ctx.tx, "employees", v.id, columns(v));
      await savePhoto(ctx, v.id, v.photo);
      return { message: "Saved." };
    },
  }),

  "employee.delete": op({
    record: "employee",
    need: "admin",
    reason: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      await softDelete(ctx, "employees", v.id);
      // A person who has left can't keep signing in.
      await ctx.tx.execute({ sql: "UPDATE users SET active = 0 WHERE employee_id = ?", args: [v.id] });
      await ctx.tx.execute({ sql: "DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE employee_id = ?)", args: [v.id] });
      return { message: "Deleted.", href: "/admin/employees" };
    },
  }),

  "employee.restore": op({
    record: "employee",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "employees", v.id);
      return { message: "Restored." };
    },
  }),

  // First entries of the day: each is one tap. Changing what's already there is attendance.edit.
  "attendance.mark": op({
    record: "attendance",
    need: "attendance",
    silent: true,
    schema: z.object({ employeeId: id, date: pastDate, what: z.enum(["in", "out", "present", "half", "absent"]), time }),
    async run(ctx, v) {
      if (v.date !== today() && !ctx.can("admin")) throw new Problem("Only an admin can change earlier days.");
      const employee = await worker(ctx, v.employeeId);
      const row = await dayOf(ctx, v.employeeId, v.date);
      sameBusiness(ctx, row);
      const before = row ? await snapshot(ctx.tx, "attendance", num(row.id), ctx.biz) : null;
      const daily = num(employee.daily_wage);
      let attendanceId = num(row?.id);

      if (v.what === "out") {
        if (!row?.check_in) throw new Problem("Check in first.");
        if (row.check_out) throw new Problem("Already checked out. Use Edit to change it.");
        if (!v.time) throw new Problem("Enter a time", undefined, "time");
        await update(ctx.tx, "attendance", attendanceId, { check_out: v.time });
      } else if (v.what === "in") {
        if (row?.check_in || row?.status === "absent") throw new Problem("Already marked for this day. Use Edit to change it.");
        if (!v.time) throw new Problem("Enter a time", undefined, "time");
        if (row) await update(ctx.tx, "attendance", attendanceId, { check_in: v.time });
        else
          attendanceId = await insert(ctx.tx, "attendance", {
            employee_id: v.employeeId, business: ctx.biz, date: v.date, status: "present", check_in: v.time, wage: wageFor("present", daily),
          });
      } else {
        if (row) throw new Problem("Already marked for this day. Use Edit to change it.");
        attendanceId = await insert(ctx.tx, "attendance", {
          employee_id: v.employeeId, business: ctx.biz, date: v.date, status: v.what, wage: wageFor(v.what, daily),
        });
      }
      await ctx.log(`attendance.${v.what}`, "attendance", attendanceId, before, await snapshot(ctx.tx, "attendance", attendanceId, ctx.biz));
      return { message: v.what === "in" ? "Checked in." : v.what === "out" ? "Checked out." : "Marked." };
    },
  }),

  "attendance.edit": op({
    record: "attendance",
    need: "attendance",
    approval: true,
    reason: true,
    schema: z.object({ id, status: z.enum(["present", "half", "absent"]), checkIn: time, checkOut: time, wage: amount, note: text(200) }),
    async run(ctx, v) {
      if (v.checkOut && !v.checkIn) throw new Problem("Check in first.", undefined, "checkIn");
      const absent = v.status === "absent";
      const row = (await one(ctx.tx, "SELECT * FROM attendance WHERE id = ?", v.id))!;
      // Staff don't see or set wages: theirs follow the day unless nothing about it changed.
      const daily = async () => num((await one(ctx.tx, "SELECT daily_wage FROM employees WHERE id = ?", num(row.employee_id)))?.daily_wage);
      const wage = ctx.can("admin") ? v.wage : row.status === v.status ? num(row.wage) : wageFor(v.status, await daily());
      await update(ctx.tx, "attendance", v.id, {
        status: v.status, check_in: absent ? null : v.checkIn || null, check_out: absent ? null : v.checkOut || null, wage, note: v.note,
      });
      return { message: "Saved." };
    },
  }),

  "wage.pay": op({
    record: "wage",
    need: "admin",
    schema: z.object({ employeeId: id, workDate: pastDate, payDate: pastDate, wage: amount, amount: paid, method, note: text(200) }),
    async run(ctx, v) {
      await worker(ctx, v.employeeId);
      const row = await dayOf(ctx, v.employeeId, v.workDate);
      sameBusiness(ctx, row);
      // The day's wage can be settled while paying, e.g. more for a long day.
      if (row && num(row.wage) !== v.wage) {
        const before = await snapshot(ctx.tx, "attendance", num(row.id), ctx.biz);
        await update(ctx.tx, "attendance", num(row.id), { wage: v.wage });
        await ctx.log("attendance.wage", "attendance", num(row.id), before, await snapshot(ctx.tx, "attendance", num(row.id), ctx.biz));
      }
      const wageId = await insert(ctx.tx, "wage_payments", {
        employee_id: v.employeeId, business: ctx.biz, work_date: v.workDate, pay_date: v.payDate, amount: v.amount, method: v.method, note: v.note, created_by: ctx.user.name,
      });
      return { id: wageId, message: "Wage payment recorded." };
    },
  }),

  // One amount towards every unpaid day, oldest first.
  "wage.settle": op({
    record: "wage",
    need: "admin",
    silent: true,
    schema: z.object({ employeeId: id, amount: paid, payDate: pastDate, method, note: text(200) }),
    async run(ctx, v) {
      await worker(ctx, v.employeeId);
      const { rows } = await ctx.tx.execute({
        sql: `SELECT a.date, a.wage - COALESCE((SELECT SUM(w.amount) FROM wage_payments w WHERE w.employee_id = a.employee_id AND w.work_date = a.date AND w.business = a.business AND w.deleted_at IS NULL), 0) AS due
              FROM attendance a WHERE a.employee_id = ? AND a.business = ? ORDER BY a.date`,
        args: [v.employeeId, ctx.biz],
      });
      const unpaid = rows.filter((r) => num(r.due) > 0);
      const total = unpaid.reduce((sum, r) => sum + num(r.due), 0);
      if (v.amount > total) throw new Problem("Only {n} is pending. Pay anything extra on a day of its own.", { n: `₹${total / 100}` }, "amount");
      let left = v.amount;
      for (const r of unpaid) {
        if (!left) break;
        const part = Math.min(left, num(r.due));
        left -= part;
        const wageId = await insert(ctx.tx, "wage_payments", {
          employee_id: v.employeeId, business: ctx.biz, work_date: str(r.date), pay_date: v.payDate, amount: part, method: v.method, note: v.note, created_by: ctx.user.name,
        });
        await ctx.log("wage.pay", "wage", wageId, null, await snapshot(ctx.tx, "wage", wageId, ctx.biz));
      }
      return { message: "Wage payment recorded." };
    },
  }),

  "wage.delete": op({
    record: "wage",
    need: "admin",
    reason: true,
    notify: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      await softDelete(ctx, "wage_payments", v.id);
      return { message: "Deleted." };
    },
  }),

  "wage.restore": op({
    record: "wage",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "wage_payments", v.id);
      return { message: "Restored." };
    },
  }),

  // Cashbook: expenses, and money in that isn't from a customer.
  "cash.create": op({
    record: "cash",
    need: "cash",
    schema: z.object({
      direction: z.enum(["in", "out"]), category: required("Choose a type", 40), amount: paid, date: pastDate, method, note: text(200),
    }),
    async run(ctx, v) {
      if (v.direction === "in" && !ctx.can("admin")) throw new Problem("You don't have permission to do that.");
      const entryId = await insert(ctx.tx, "cash_entries", {
        business: ctx.biz, direction: v.direction, category: v.category, amount: v.amount, date: v.date, method: v.method, note: v.note, created_by: ctx.user.name,
      });
      return { id: entryId, message: "Saved." };
    },
  }),

  "cash.delete": op({
    record: "cash",
    need: "cash",
    approval: true,
    reason: true,
    notify: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      await softDelete(ctx, "cash_entries", v.id);
      return { message: "Deleted." };
    },
  }),

  "cash.restore": op({
    record: "cash",
    need: "admin",
    schema: z.object({ id }),
    async run(ctx, v) {
      await undelete(ctx, "cash_entries", v.id);
      return { message: "Restored." };
    },
  }),
};

