import type { Metadata } from "next";
import Link from "next/link";
import { MarkSeen } from "@/components/admin/seen";
import { EmptyState, List, PageTitle } from "@/components/admin/ui";
import { requirePage } from "@/lib/admin/auth";
import type { K } from "@/lib/admin/i18n";
import { notifications } from "@/lib/admin/oversight";
import { formatTimestamp } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications" };

const texts: Record<string, K> = {
  "approval.asked": "Approval needed", "approval.approved": "Your request was approved", "approval.rejected": "Your request was rejected", "stock.low": "Low stock", overdue: "Overdue", "enquiry.new": "New enquiry",
  "booking.create": "New booking", "booking.cancel": "Booking cancelled", "booking.delete": "Booking deleted", "order.create": "New order", "order.cancel": "Order cancelled", "order.delete": "Order deleted",
  "invoice.cancel": "Bill cancelled", "invoice.delete": "Bill deleted", "payment.delete": "Payment deleted", "cash.delete": "Cashbook entry deleted", "wage.delete": "Wage payment deleted",
};

export default async function NotificationsPage() {
  const { user, biz, t } = await requirePage();
  const list = await notifications(user, biz);
  return (
    <div className="max-w-3xl">
      <PageTitle title={t("Notifications")} />
      {list.length ? (
        <List>
          {list.map((n) => (
            <Link key={n.id} href={n.href} className="flex gap-3 px-4 py-3 hover:bg-page">
              <span aria-hidden className={cn("mt-2 size-2.5 shrink-0 rounded-full", n.unread ? "bg-danger" : "bg-transparent")} />
              <span className="min-w-0 flex-1">
                <span className={cn("block", n.unread && "font-bold")}>{t(texts[n.kind] ?? "Changed")}{n.unread && <span className="sr-only"> ({t("New")})</span>}</span>
                <span className="block break-words">{n.label}</span>
                <span className="block text-[0.875rem] text-fg-2">{[formatTimestamp(n.at), n.by].filter(Boolean).join(" · ")}</span>
              </span>
            </Link>
          ))}
        </List>
      ) : <EmptyState title={t("No notifications yet")} />}
      <MarkSeen lastId={list[0]?.id ?? 0} />
    </div>
  );
}
