import Link from "next/link";
import { History, Trash2 } from "lucide-react";
import { ActionForm, Reason, Submit } from "@/components/admin/forms";
import { Badge, Chips, Notice, Nothing, Reveal } from "@/components/admin/ui";
import { translate, type K, type Lang, type T } from "@/lib/admin/i18n";
import { rupees } from "@/lib/admin/money";
import type { LogEntry, Request } from "@/lib/admin/oversight";
import type { RecordType, Snapshot } from "@/lib/admin/records";
import { formatTimestamp } from "@/lib/dates";
import { cn } from "@/lib/utils";

/* Pieces used on several admin pages. */

export const param = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
export const idParam = async (params: Promise<{ id: string }>) => {
  const id = Number((await params).id);
  return Number.isInteger(id) && id > 0 ? id : 0;
};

/** ₹ owed: red while something is due, green when it's in the customer's favour. */
export function Balance({ amount, t }: { amount: number; t: T }) {
  if (amount === 0) return <span className="text-[0.9375rem] text-fg-2">{t("Settled")}</span>;
  return (
    <>
      <span className={cn("block font-bold tabular-nums", amount > 0 ? "text-danger" : "text-ok")}>{rupees(Math.abs(amount))}</span>
      <span className="text-[0.8125rem] text-fg-2">{amount > 0 ? t("to get") : t("advance")}</span>
    </>
  );
}

/** What was done, as a person would say it. */
const verbs: Record<string, K> = {
  create: "Added", update: "Changed", delete: "Deleted", restore: "Restored", cancel: "Cancelled", dispatch: "Sent out", return: "Took back", adjust: "Changed stock", archive: "Archived or brought back",
  import: "Imported from CSV", settle: "Paid", approve: "Approved", reject: "Rejected", in: "Checked in", out: "Checked out", present: "Marked present", half: "Marked half day", absent: "Marked absent", edit: "Changed", wage: "Changed the day's wage", pay: "Paid",
  shared: "Shared", save: "Changed", password: "Changed the password", add: "Added", remove: "Removed", login: "Signed in", logout: "Signed out", failed: "Failed sign-in",
};
const outcomes: Record<string, K> = { asked: "Asked for approval", approved: "Approved", rejected: "Rejected" };

export function actionText(t: T, action: string) {
  const parts = action.split(".");
  const last = parts[parts.length - 1];
  const verb = (name: string) => t(verbs[name] ?? "Changed");
  return outcomes[last] ? `${t(outcomes[last])}: ${verb(parts[1])}` : verb(parts[1] ?? parts[0]);
}

const show = (lang: Lang, v: Snapshot[string] | undefined) => (v == null || v === "" ? "—" : Array.isArray(v) ? v.join("\n") || "—" : translate(lang, String(v)));

/** Before and after, side by side: only what changed. */
export function Changes({ before, after, lang, t, all = false }: { before: Snapshot | null; after: Snapshot | null; lang: Lang; t: T; all?: boolean }) {
  const keys = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])];
  const changed = keys.filter((key) => (all || !before || !after || JSON.stringify(before[key]) !== JSON.stringify(after[key])) && (show(lang, before?.[key]) !== "—" || show(lang, after?.[key]) !== "—"));
  if (!changed.length) return <p className="text-[0.9375rem] text-fg-2">{t("No details were changed.")}</p>;
  return (
    <dl className="divide-y divide-hair text-[0.9375rem]">
      {changed.map((key) => (
        <div key={key} className="py-2">
          <dt className="text-[0.875rem] text-fg-2">{translate(lang, key)}</dt>
          <dd className="mt-0.5 break-words whitespace-pre-line">
            {before && after ? (
              <span className="grid gap-1 sm:grid-cols-2 sm:gap-4">
                <span className="text-danger line-through decoration-danger/50"><span className="sr-only">{t("Before")}: </span>{show(lang, before[key])}</span>
                <span className="font-semibold text-ok"><span className="sr-only">{t("After")}: </span>{show(lang, after[key])}</span>
              </span>
            ) : (
              <span className="font-medium">{show(lang, (after ?? before)?.[key])}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** The record's own history, for admins. */
export function HistoryCard({ entries, t, lang }: { entries: LogEntry[]; t: T; lang: Lang }) {
  return (
    <details className="no-print overflow-hidden rounded-2xl border border-hair bg-surface">
      <summary className="flex min-h-13 cursor-pointer items-center gap-2 px-4 font-semibold"><History className="size-5 text-fg-2" /> {t("Full history")} ({entries.length})</summary>
      {entries.length ? entries.map((e) => <LogRow key={e.id} e={e} t={t} lang={lang} />) : <Nothing>{t("Changes made before the upgrade weren't recorded.")}</Nothing>}
    </details>
  );
}

export function LogRow({ e, t, lang, href, type }: { e: LogEntry; t: T; lang: Lang; href?: string | null; type?: K }) {
  const detail = Boolean(e.before || e.after);
  const head = (
    <span className="min-w-0 flex-1">
      <span className="block break-words">
        <b className="font-semibold">{e.by}</b> · {actionText(t, e.action)}{type && <> · {t(type)}</>}
      </span>
      {e.label && <span className="block font-medium break-words">{e.label}</span>}
      <span className="block text-[0.875rem] text-fg-2">
        {formatTimestamp(e.at)}{e.approvedBy && ` · ${t("Approved by {name}", { name: e.approvedBy })}`}
      </span>
      {e.reason && <span className="block text-[0.875rem] break-words text-fg-2">“{e.reason}”</span>}
    </span>
  );
  if (!detail) return <div className="flex border-t border-hair px-4 py-3">{head}</div>;
  return (
    <details className="border-t border-hair">
      <summary className="flex cursor-pointer gap-3 px-4 py-3 hover:bg-page">{head}<span className="self-center text-[0.875rem] font-medium text-brand">{t("Details")}</span></summary>
      <div className="bg-page px-4 py-2">
        <Changes before={e.before} after={e.after} lang={lang} t={t} />
        {href && <Link href={href} className="inline-flex min-h-11 items-center font-semibold text-brand underline">{t("Open")}</Link>}
      </div>
    </details>
  );
}

/** Says that something about this record is waiting for an admin. */
export function PendingNotice({ requests, t, admin }: { requests: Request[]; t: T; admin: boolean }) {
  if (!requests.length) return null;
  return (
    <Notice tone="warn">
      {requests.map((r) => (
        <p key={r.id}><b>{r.by}</b>: {actionText(t, r.op)} · {t("Waiting for approval")}</p>
      ))}
      {admin && <Link href="/admin/approvals" className="font-semibold underline">{t("Review")}</Link>}
    </Notice>
  );
}

/** Delete (or cancel) with a reason. Staff ask; admins do. */
export function DeleteForm({ op, id, label, t, asks, note }: { op: string; id: number; label: K; t: T; asks: boolean; note?: K }) {
  return (
    <Reveal label={t(label)} icon={Trash2} variant="danger">
      <ActionForm op={op} values={{ id }}>
        {note && <p className="text-[0.9375rem] text-fg-2">{t(note)}</p>}
        {asks && <p className="text-[0.9375rem] font-medium text-gold-ink">{t("An admin has to approve this change first.")}</p>}
        <Reason />
        <Submit variant="danger">{asks ? t("Send for approval") : t(label)}</Submit>
      </ActionForm>
    </Reveal>
  );
}

/** Across the top of a deleted record. */
export function DeletedNotice({ type, id, at, by, reason, t, admin }: { type: RecordType; id: number; at: string | null; by?: string | null; reason?: string | null; t: T; admin: boolean }) {
  if (!at) return null;
  return (
    <div role="alert" className="mb-4 rounded-2xl border border-danger/40 bg-danger-soft p-4">
      <Badge tone="solid">{t("DELETED")}</Badge>
      <p className="mt-2">{formatTimestamp(at)}{by && ` · ${by}`}</p>
      {reason && <p className="text-fg-2">“{reason}”</p>}
      {admin && (
        <ActionForm op={`${type}.restore`} values={{ id }} className="mt-3"><Submit variant="secondary">{t("Restore")}</Submit></ActionForm>
      )}
    </div>
  );
}


/** English or Malayalam for a bill or statement: what is shown, shared, downloaded and printed. */
export function PaperLang({ href, lang, t }: { href: string; lang: Lang; t: T }) {
  return <Chips label={t("Language on bills")} items={[{ href: `${href}?in=en`, label: "English", active: lang === "en" }, { href: `${href}?in=ml`, label: "മലയാളം", active: lang === "ml" }]} />;
}
