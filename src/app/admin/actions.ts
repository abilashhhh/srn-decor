"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { currentBiz, currentUser, screenPrefs, saveBusiness, setPrefsCookie, signIn, signOut } from "@/lib/admin/auth";
import { audit, perform } from "@/lib/admin/core";
import { isLang, makeT, Problem, translate, type Lang } from "@/lib/admin/i18n";
import { listItemsWithStock } from "@/lib/admin/inventory";
import { ops } from "@/lib/admin/ops";
import { checkPassword, hashPassword } from "@/lib/admin/password";
import { can, canUse, fontSizes, isBiz, type FontSize } from "@/lib/admin/permissions";
import { getDb, withTx } from "@/lib/db/client";
import { isIsoDate } from "@/lib/dates";

export type FormState = {
  ok?: boolean;
  /** Sent to an admin instead of being done. */
  pending?: boolean;
  message?: string;
  errors?: Record<string, string>;
  problems?: string[];
  href?: string;
};

/** Turns a refused change into text for the form. Real faults are logged and kept vague. */
function failure(error: unknown, lang: Lang): FormState {
  const say = (key: string) => translate(lang, key);
  if (error instanceof Problem) {
    const message = translate(lang, error.key, error.vars);
    return error.field ? { errors: { [error.field]: message }, message } : { message };
  }
  if (error instanceof z.ZodError) {
    const errors: Record<string, string> = {};
    for (const issue of error.issues) errors[String(issue.path[0] ?? "form")] ??= say(issue.message);
    return { errors, message: Object.values(errors)[0] };
  }
  console.error("[admin]", error);
  return { message: say("Something went wrong and nothing was saved. Please try again.") };
}

/**
 * The one way in for every change. `op` names the operation; perform()
 * checks who is asking before anything happens.
 */
export async function act(_: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  try {
    const name = String(formData.get("op") ?? "");
    const definition = Object.hasOwn(ops, name) ? ops[name] : undefined;
    if (!definition) throw new Problem("You don't have permission to do that.");
    // Forms say which business they were opened in, in case it was switched in another tab.
    const asked = formData.get("biz");
    const biz = isBiz(asked) ? asked : await currentBiz(user);
    const raw: Record<string, unknown> = {};
    for (const key of new Set(formData.keys())) {
      if (key.endsWith("[]")) raw[key.slice(0, -2)] = formData.getAll(key);
      else raw[key] = formData.get(key);
    }
    const outcome = await perform(name, definition, raw, { user, biz, reason: String(formData.get("reason") ?? ""), key: String(formData.get("key") ?? "").slice(0, 60) });
    revalidatePath("/admin", "layout");
    return {
      ok: true,
      pending: outcome.pending,
      message: outcome.message && translate(user.lang, outcome.message, outcome.vars),
      href: outcome.href,
      problems: outcome.problems,
    };
  } catch (error) {
    return failure(error, user.lang);
  }
}

/* ------------------------------------------------------------------ */
/*  Signing in and personal settings                                   */
/* ------------------------------------------------------------------ */

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const { lang } = await screenPrefs();
  try {
    await signIn(String(formData.get("username") ?? ""), String(formData.get("password") ?? ""));
  } catch (error) {
    return failure(error, lang);
  }
  const next = String(formData.get("next") ?? "");
  redirect(/^\/admin(\/|$)/.test(next) ? next : "/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}

export async function switchBusiness(formData: FormData) {
  const user = await currentUser();
  const biz = formData.get("biz");
  if (user && isBiz(biz) && canUse(user, biz)) {
    await saveBusiness(user, biz);
    revalidatePath("/admin", "layout");
  }
  const to = String(formData.get("to") ?? "");
  redirect(/^\/admin(\/|$)/.test(to) ? to : "/admin");
}

/** Language and text size: saved on the account, and in a cookie for the sign-in page. */
export async function savePrefs(formData: FormData) {
  const prefs = await screenPrefs();
  const user = await currentUser();
  const lang = formData.get("lang") ?? user?.lang ?? prefs.lang;
  const size = formData.get("fontSize") ?? user?.fontSize ?? prefs.fontSize;
  if (!isLang(lang) || !fontSizes.some((f) => f.value === size)) return;
  await setPrefsCookie(lang, size as FontSize);
  if (user) await (await getDb()).execute({ sql: "UPDATE users SET lang = ?, font_size = ? WHERE id = ?", args: [lang, String(size), user.id] });
  revalidatePath("/admin", "layout");
}

export async function changeMyPassword(_: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  const t = makeT(user.lang);
  const next = String(formData.get("password") ?? "");
  if (next.length < 8) return { errors: { password: t("Use at least 8 characters") } };
  const db = await getDb();
  const { rows } = await db.execute({ sql: "SELECT password_hash FROM users WHERE id = ?", args: [user.id] });
  if (!(await checkPassword(String(formData.get("current") ?? ""), String(rows[0]?.password_hash)))) return { errors: { current: t("That password isn't right.") } };
  const hash = await hashPassword(next);
  await withTx(async (tx) => {
    await tx.execute({ sql: "UPDATE users SET password_hash = ? WHERE id = ?", args: [hash, user.id] });
    await tx.execute({ sql: "DELETE FROM sessions WHERE user_id = ?", args: [user.id] });
    await audit(tx, user, null, { action: "user.password", type: "user", id: user.id, label: user.name });
  });
  // Every device is signed out, then this one is signed back in.
  (await cookies()).delete({ name: "srn-session", path: "/admin" });
  await signIn(user.username, next);
  return { ok: true, message: t("Password changed.") };
}

/** Marks everything in the notification list as seen. */
export async function seeNotifications(lastId: number) {
  const user = await currentUser();
  if (!user || !Number.isInteger(lastId)) return;
  await (await getDb()).execute({
    sql: `INSERT INTO notification_seen (user_id, business, last_id) VALUES (?, ?, ?)
          ON CONFLICT (user_id, business) DO UPDATE SET last_id = MAX(last_id, excluded.last_id)`,
    args: [user.id, await currentBiz(user), lastId],
  });
  revalidatePath("/admin", "layout");
}

/** Free stock per item for a date range — used live by the booking form. */
export async function availabilityFor(start: string, end: string, excludeBooking = 0) {
  const user = await currentUser();
  if (!user || !can(user, "bookings.view") || !canUse(user, "decor")) return null;
  if (!isIsoDate(start) || !isIsoDate(end) || end < start) return null;
  const items = await listItemsWithStock("decor", { start, end, excludeBooking: Number(excludeBooking) || 0 });
  return Object.fromEntries(items.map((i) => [i.id, Math.max(0, i.available)]));
}
