import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, Mail, Phone } from "lucide-react";
import { countEnquiries, listEnquiries, type EnquiryStatus as Status } from "@/lib/admin/enquiries";
import { formatDay, formatTimestamp, isIsoDate } from "@/lib/dates";
import { cn, telLink, whatsappLink } from "@/lib/utils";
import { EnquiryForm } from "@/components/admin/forms";
import { adminButton, Badge, EmptyState, enquiryLabel, EnquiryStatus, PageTitle } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

export const metadata: Metadata = { title: "Enquiries" };

const views: (Status | "all")[] = ["all", "new", "contacted", "booked", "closed"];

/** wa.me link to the customer (Indian numbers get the 91 prefix). */
function whatsappTo(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0/, "");
  return whatsappLink(undefined, digits.length === 10 ? `91${digits}` : digits);
}

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  const sp = await searchParams;
  const view = views.find((v) => v === sp.status) ?? "all";
  const [enquiries, counts] = await Promise.all([listEnquiries(view), countEnquiries()]);

  return (
    <>
      <PageTitle title="Enquiries" description="Everything sent through the website's enquiry form, newest first." />

      <nav aria-label="Enquiry status" className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {views.map((v) => (
          <Link
            key={v}
            href={v === "all" ? "/admin/enquiries" : `/admin/enquiries?status=${v}`}
            aria-current={view === v ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
              view === v ? "border-ink bg-ink text-ivory" : "border-line-strong/70 text-ink/75 hover:border-ink/50",
            )}
          >
            {v === "all" ? "All" : enquiryLabel[v]} <span className="opacity-60">{counts[v]}</span>
          </Link>
        ))}
      </nav>

      {enquiries.length === 0 ? (
        <EmptyState title="No enquiries here">
          When someone sends the enquiry form on the website, it lands here (as well as by email, if that&rsquo;s set up).
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {enquiries.map((e) => (
            <li key={e.id} id={`enquiry-${e.id}`} className="scroll-mt-24 rounded-lg border border-line bg-paper">
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-2xl text-ink">{e.name}</span>
                    <EnquiryStatus status={e.status} />
                    {e.locale === "ml" && <Badge>Malayalam</Badge>}
                  </p>
                  <p className="mt-1 text-sm text-ink/85">
                    {e.eventType}
                    {e.eventDate && ` · ${isIsoDate(e.eventDate) ? formatDay(e.eventDate) : e.eventDate}`}
                    {e.guests && ` · ${e.guests} guests`}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">Received {formatTimestamp(e.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={telLink(e.phone)} className={adminButton({ variant: "secondary", size: "sm" })}>
                    <Phone className="size-3.5" /> {e.phone}
                  </a>
                  <a href={whatsappTo(e.phone)} target="_blank" rel="noopener noreferrer" className={adminButton({ variant: "whatsapp", size: "sm" })}>
                    <WhatsAppIcon className="size-3.5" /> WhatsApp
                  </a>
                  {e.email && (
                    <a href={`mailto:${e.email}`} className={adminButton({ variant: "secondary", size: "sm" })}>
                      <Mail className="size-3.5" /> Email
                    </a>
                  )}
                </div>
              </div>

              {(e.location || e.budget || e.message) && (
                <dl className="grid gap-x-8 gap-y-3 border-t border-line px-5 py-4 text-sm sm:grid-cols-3">
                  {e.location && (
                    <div>
                      <dt className="text-xs text-muted">Venue</dt>
                      <dd className="text-ink">{e.location}</dd>
                    </div>
                  )}
                  {e.budget && (
                    <div>
                      <dt className="text-xs text-muted">Budget</dt>
                      <dd className="text-ink">{e.budget}</dd>
                    </div>
                  )}
                  {e.message && (
                    <div className="sm:col-span-3">
                      <dt className="text-xs text-muted">Message</dt>
                      <dd className="leading-relaxed whitespace-pre-line text-ink">{e.message}</dd>
                    </div>
                  )}
                </dl>
              )}

              <div className="flex flex-col gap-4 border-t border-line bg-ivory/50 px-5 py-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex-1">
                  <EnquiryForm id={e.id} status={e.status} notes={e.notes} />
                </div>
                <Link href={`/admin/bookings/new?enquiry=${e.id}`} className={adminButton({ size: "md" })}>
                  <CalendarPlus className="size-4" /> Create booking
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
