import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus, Mail, Phone, Plus } from "lucide-react";
import { ActionForm, Choose, Field, Submit, TextArea } from "@/components/admin/forms";
import { DeleteForm, param } from "@/components/admin/parts";
import { SearchList } from "@/components/admin/search";
import { adminButton, Badge, Card, Chips, EmptyState, Facts, PageTitle, Reveal, Status } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { requirePage } from "@/lib/admin/auth";
import { countEnquiries, listEnquiries, type EnquiryStatus } from "@/lib/admin/enquiries";
import type { K } from "@/lib/admin/i18n";
import { formatDay, formatTimestamp } from "@/lib/dates";
import { telLink, whatsappTo } from "@/lib/utils";

export const metadata: Metadata = { title: "Enquiries" };

const views: { value: EnquiryStatus | "all"; label: K }[] = [
  { value: "all", label: "All" }, { value: "new", label: "New" }, { value: "contacted", label: "Contacted" }, { value: "booked", label: "Booked" }, { value: "closed", label: "Closed" },
];

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  const { biz, t, can } = await requirePage("enquiries");
  const asked = param((await searchParams).status);
  const view = views.find((v) => v.value === asked)?.value ?? "all";
  const [enquiries, counts] = await Promise.all([listEnquiries(biz, view), countEnquiries(biz)]);
  const admin = can("admin");
  const chips = <Chips label={t("Enquiries")} items={views.map((v) => ({ href: v.value === "all" ? "/admin/enquiries" : `/admin/enquiries?status=${v.value}`, label: `${t(v.label)} ${counts[v.value]}`, active: v.value === view }))} />;

  return (
    <>
      <PageTitle title={t("Enquiries")} />
      <Reveal label={t("Add enquiry")} icon={Plus} className="mb-4">
        <ActionForm op="enquiry.create">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="name" label={t("Name")} required />
            <Field name="phone" label={t("Phone")} type="tel" />
            <Field name="eventType" label={biz === "decor" ? t("Event") : t("What do they need?")} />
            <Field name="eventDate" label={t("Date")} type="date" />
            <Field name="location" label={t("Place")} />
          </div>
          <TextArea name="message" label={t("Message")} />
          <Submit>{t("Save")}</Submit>
        </ActionForm>
      </Reveal>
      {enquiries.length === 0 ? (
        <>{chips}<EmptyState title={t("No enquiries here")} /></>
      ) : (
        <SearchList
          key={view}
          placeholder={t("Search name, place or phone")}
          className="space-y-3"
          rows={enquiries.map((e) => ({
            key: e.id,
            search: [e.name, e.phone, e.location, e.eventType, e.message],
            node: (
              <div id={`enquiry-${e.id}`} className="scroll-mt-20">
                <Card>
                  <p className="flex flex-wrap items-center gap-2"><b className="text-lg">{e.name}</b><Status of={`enquiry.${e.status}`} t={t} />{e.locale === "ml" && <Badge>മലയാളം</Badge>}</p>
                  <p className="text-[0.9375rem]">{[e.eventType, formatDay(e.eventDate), e.guests && `${e.guests} ${t("guests")}`].filter(Boolean).join(" · ")}</p>
                  <p className="mb-3 text-[0.875rem] text-fg-2">{formatTimestamp(e.createdAt)}</p>
                  <Facts items={[[t("Place"), e.location], [t("Budget"), e.budget], [t("Message"), e.message]]} />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {e.phone && (
                      <>
                        <a href={telLink(e.phone)} className={adminButton({ variant: "secondary" })}><Phone className="size-5" /> {e.phone}</a>
                        <a href={whatsappTo(e.whatsapp || e.phone)} target="_blank" rel="noopener noreferrer" className={adminButton({ variant: "whatsapp" })}><WhatsAppIcon className="size-5" /> WhatsApp</a>
                      </>
                    )}
                    {e.email && <a href={`mailto:${e.email}`} className={adminButton({ variant: "secondary" })}><Mail className="size-5" /> {t("Email")}</a>}
                    {biz === "decor" && can("bookings.create") && e.status !== "booked" && <Link href={`/admin/bookings/new?enquiry=${e.id}`} className={adminButton()}><CalendarPlus className="size-5" /> {t("Create booking")}</Link>}
                  </div>
                  <div className="mt-4 border-t border-hair pt-4">
                    <ActionForm op="enquiry.update" values={{ id: e.id }} className="grid gap-3 sm:grid-cols-[12rem_1fr_auto] sm:items-end">
                      <Choose name="status" label={t("Status")} defaultValue={e.status} options={views.slice(1).map((v) => ({ value: v.value, label: t(v.label) }))} />
                      <TextArea name="notes" label={t("Notes")} rows={1} defaultValue={e.notes} />
                      <Submit variant="secondary">{t("Save")}</Submit>
                    </ActionForm>
                  </div>
                  <div className="mt-3"><DeleteForm op="enquiry.delete" id={e.id} label="Delete" t={t} asks={!admin} /></div>
                </Card>
              </div>
            ),
          }))}
        >
          {chips}
        </SearchList>
      )}
    </>
  );
}
