"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { format } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { formatDate } from "@/lib/enquiry";
import { cn, has, whatsappLink } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

/**
 * "Is my date free?" It never answers by itself: it opens WhatsApp when a
 * number is set, otherwise the enquiry form with these details filled in.
 */
export function Availability({ services }: { services: { slug: string; title: string }[] }) {
  const { locale, dict, href } = useI18n();
  const router = useRouter();
  const t = dict.hero.quick;
  const guestOptions = dict.form.guestOptions;
  const [slug, setSlug] = useState(services[0].slug);
  const [date, setDate] = useState("");
  const [guests, setGuests] = useState(guestOptions[2]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!has.whatsapp) {
      const query = new URLSearchParams({ service: slug, guestRange: guests, ...(date && { date }) });
      router.push(href(`/contact?${query}`));
      return;
    }
    const text = [
      t.message,
      format(t.eventLine, { value: services.find((s) => s.slug === slug)?.title ?? "" }),
      date && format(t.dateLine, { value: formatDate(date, locale) }),
      format(t.guestsLine, { value: guests }),
    ]
      .filter(Boolean)
      .join("\n");
    window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
  }

  const field = "relative flex min-w-0 flex-col gap-0.5 px-6 py-4 lg:border-r lg:border-hair";
  const control =
    "h-8 w-full min-w-0 cursor-pointer appearance-none truncate rounded-sm bg-transparent pr-6 font-semibold text-fg";
  const chevron = "pointer-events-none absolute right-6 bottom-6 size-4 text-gold-ink";

  return (
    <div id="availability" className="container-x relative z-10 -mt-14 scroll-mt-28">
      <form
        onSubmit={onSubmit}
        aria-label={t.label}
        className="grid grid-cols-2 items-center rounded-3xl bg-surface shadow-lift lg:grid-cols-[1.4fr_1fr_1fr_auto] lg:rounded-full lg:pl-4"
      >
        <label className={cn(field, "col-span-2 border-b border-hair lg:col-span-1 lg:border-b-0")}>
          <span className="label text-fg-2">{t.event}</span>
          <select value={slug} onChange={(e) => setSlug(e.target.value)} className={control}>
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
          <ChevronDown className={chevron} aria-hidden />
        </label>
        <label className={cn(field, "border-r border-hair")}>
          <span className="label text-fg-2">{t.date}</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={cn(control, "pr-0")} />
        </label>
        <label className={cn(field, "lg:border-r-0")}>
          <span className="label text-fg-2">{t.guests}</span>
          <select value={guests} onChange={(e) => setGuests(e.target.value)} className={control}>
            {guestOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <ChevronDown className={chevron} aria-hidden />
        </label>
        <div className="col-span-2 p-3 pt-0 lg:col-span-1 lg:pt-3">
          <button type="submit" className={buttonClass({ size: "lg", className: "w-full" })}>
            {has.whatsapp && <WhatsAppIcon className="size-5" />}
            {t.submit}
          </button>
        </div>
      </form>
    </div>
  );
}
