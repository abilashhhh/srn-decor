import type { Metadata } from "next";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { ActionForm, Submit, TextArea } from "@/components/admin/forms";
import { actionText, Changes, param } from "@/components/admin/parts";
import { Card, Chips, EmptyState, PageTitle, Reveal, Status } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import { listRequests, recordHref } from "@/lib/admin/oversight";
import { bizName } from "@/lib/admin/permissions";
import { records, type Snapshot } from "@/lib/admin/records";
import { formatTimestamp } from "@/lib/dates";

export const metadata: Metadata = { title: "Approvals" };

// Staff who mark attendance don't see what people earn.
const withoutWage = (s: Snapshot | null) => s && Object.fromEntries(Object.entries(s).filter(([key]) => key !== "Wage for the day"));

export default async function ApprovalsPage({ searchParams }: PageProps<"/admin/approvals">) {
  const { user, biz, t, lang, can } = await requirePage();
  const admin = can("admin");
  const view = param((await searchParams).view) === "done" ? "done" : "pending";
  const requests = await listRequests(user, biz, view);
  return (
    <div className="max-w-3xl">
      <PageTitle title={admin ? t("Approvals") : t("My requests")} />
      <Chips label={t("Requests")} items={[{ href: "/admin/approvals", label: t("Waiting"), active: view === "pending" }, { href: "/admin/approvals?view=done", label: t("Answered"), active: view === "done" }]} />
      {requests.length === 0 ? <EmptyState title={view === "pending" ? t("Nothing is waiting") : t("Nothing yet.")} /> : (
        <ul className="space-y-4">
          {requests.map((r) => {
            const href = recordHref(r.type, r.recordId);
            const clean = (s: Snapshot | null) => (admin ? s : withoutWage(s));
            return (
              <li key={r.id} id={`request-${r.id}`} className="scroll-mt-20">
                <Card>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-lg font-bold">{t(records[r.type].label)}: {actionText(t, r.op)}</p>
                      <p className="font-medium break-words">{href && r.status !== "rejected" ? <Link href={href} className="underline">{r.label}</Link> : r.label}</p>
                    </div>
                    <Status of={`request.${r.status}`} t={t} />
                  </div>
                  <p className="mt-1 text-[0.9375rem] text-fg-2"><b className="text-fg">{r.by}</b> · {t(bizName[biz])} · {formatTimestamp(r.at)}</p>
                  <p className="mt-3 rounded-xl bg-tint px-4 py-3"><span className="block text-[0.875rem] text-fg-2">{t("Reason")}</span>{r.reason}</p>
                  <div className="mt-2">
                    {r.before && r.after && <p className="mt-2 text-[0.875rem] text-fg-2">{t("Now")} → {t("After approval")}</p>}
                    <Changes before={clean(r.before)} after={clean(r.after)} lang={lang} t={t} />
                  </div>
                  {r.status !== "pending" && <p className="mt-2 text-[0.9375rem] text-fg-2">{r.decidedBy} · {formatTimestamp(r.decidedAt)}{r.note && <span className="block text-fg">“{r.note}”</span>}</p>}
                  {r.status === "pending" && admin && (
                    <div className="mt-4 grid items-start gap-2.5 sm:grid-cols-2">
                      <ActionForm op="approval.approve" values={{ id: r.id }}><Submit className="sm:w-full"><Check className="size-5" /> {t("Approve")}</Submit></ActionForm>
                      <Reveal label={t("Reject")} icon={X} variant="danger">
                        <ActionForm op="approval.reject" values={{ id: r.id }}>
                          <TextArea name="note" label={t("Why? They will see this.")} />
                          <Submit variant="danger">{t("Reject")}</Submit>
                        </ActionForm>
                      </Reveal>
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
