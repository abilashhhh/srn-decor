"use client";

import { useCallback, Fragment, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Check, ChevronDown, Loader2, Send } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { enquirySchema, enquiryToText, errorCode, type EnquiryField, type EnquiryInput } from "@/lib/enquiry";
import { cn, has, whatsappLink } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { WhatsAppLink } from "@/components/ui/contact-links";

type Errors = Partial<Record<EnquiryField, string>>;

export type EnquiryDefaults = Partial<Pick<EnquiryInput, "eventType" | "eventDate" | "guests" | "location" | "message">>;

const inputClass =
  "peer w-full mt-2 min-h-12 rounded-xl border border-edge bg-page px-4 py-2.5 text-base text-fg outline-none transition-colors placeholder:text-fg-2 hover:border-fg focus:border-brand focus:ring-2 focus:ring-brand/30 aria-[invalid=true]:border-danger";

/** Replaces `{key}` in a translated sentence with rich content. */
function rich(template: string, parts: Record<string, ReactNode>) {
  return template.split(/(\{\w+\})/).map((chunk, i) => {
    const key = chunk.match(/^\{(\w+)\}$/)?.[1];
    return <Fragment key={i}>{key && key in parts ? parts[key] : chunk}</Fragment>;
  });
}

function Field({
  name,
  label,
  error,
  required,
  className,
  children,
}: {
  name: EnquiryField;
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("relative flex flex-col", className)}>
      <label htmlFor={name} className="label text-fg">
        {label}
        {required && <span className="text-gold-ink"> *</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${name}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-1.5 text-[0.9375rem] text-danger"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function SelectChevron() {
  return <ChevronDown className="pointer-events-none absolute top-[2.9rem] right-4 size-4 text-fg-2" aria-hidden />;
}

export function EnquiryForm({ defaults, eventTypes }: { defaults?: EnquiryDefaults; eventTypes: string[] }) {
  const { locale, dict } = useI18n();
  const t = dict.form;
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [submitted, setSubmitted] = useState<EnquiryInput | null>(null);

  function validate() {
    if (!formRef.current) return null;
    const data = Object.fromEntries(new FormData(formRef.current).entries());
    const result = enquirySchema.safeParse({ ...data, locale });
    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as EnquiryField;
        if (!next[key]) next[key] = t.errors[errorCode(issue.message, dict)];
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) formRef.current.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return null;
    }
    setErrors({});
    return result.data;
  }

  const toText = (data: EnquiryInput) => enquiryToText(data, t.text, locale);

  const showThanks = useCallback((el: HTMLElement | null) => {
    el?.scrollIntoView({ block: "center" });
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const data = validate();
    if (!data) return;

    setStatus("submitting");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; code?: string };
      if (!res.ok || !json.ok) throw new Error(t.errors[errorCode(json.code, dict)]);
      setSubmitted(data);
      setStatus("success");
      formRef.current?.reset();
    } catch (err) {
      setStatus("idle");
      toast.error(t.errorTitle, {
        description: err instanceof Error && err.message ? err.message : t.errorFallback,
        action: has.whatsapp
          ? {
              label: dict.common.whatsapp,
              onClick: () => window.open(whatsappLink(toText(data)), "_blank", "noopener,noreferrer"),
            }
          : undefined,
      });
    }
  }

  function sendViaWhatsApp() {
    const data = validate();
    if (!data) return;
    window.open(whatsappLink(toText(data)), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" && submitted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex min-h-120 flex-col items-center justify-center text-center"
            role="status"
            // The form is much taller than this: bring the thank-you into view.
            ref={showThanks}
          >
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
              className="flex size-16 items-center justify-center rounded-full border border-gold text-gold-ink"
            >
              <Check className="size-7" strokeWidth={1.5} />
            </motion.span>
            <h3 className="t-h2 mt-8 text-fg">{rich(t.thanks, { name: submitted.name.split(" ")[0] })}</h3>
            <p className="mt-4 max-w-md text-fg-2">
              {rich(t.received, {
                event: <span className="font-semibold text-fg">{submitted.eventType}</span>,
                phone: <span className="text-fg">{submitted.phone}</span>,
              })}
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <WhatsAppLink message={toText(submitted)} className={buttonClass({ variant: "primary" })}>
                <WhatsAppIcon className="size-4" /> {t.fasterReply}
              </WhatsAppLink>
              <button type="button" onClick={() => setStatus("idle")} className={buttonClass({ variant: "outline" })}>
                {t.another}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            onSubmit={onSubmit}
            noValidate
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid gap-x-5 gap-y-6 sm:grid-cols-2"
            aria-label={t.label}
          >
            <Field name="name" label={t.name} error={errors.name} required>
              <input
                id="name"
                name="name"
                autoComplete="name"
                placeholder={t.namePlaceholder}
                className={inputClass}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
            </Field>
            <Field name="phone" label={t.phone} error={errors.phone} required>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder={t.phonePlaceholder}
                className={inputClass}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "phone-error" : undefined}
              />
            </Field>
            <Field name="whatsapp" label={t.whatsapp} error={errors.whatsapp}>
              <input
                id="whatsapp"
                name="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="off"
                placeholder={t.whatsappHint}
                className={inputClass}
                aria-invalid={!!errors.whatsapp}
                aria-describedby={errors.whatsapp ? "whatsapp-error" : undefined}
              />
            </Field>
            <Field name="email" label={t.email} error={errors.email}>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={t.emailPlaceholder}
                className={inputClass}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
            </Field>
            <Field name="eventType" label={t.eventType} error={errors.eventType} required>
              <select
                id="eventType"
                name="eventType"
                defaultValue={defaults?.eventType ?? ""}
                className={cn(inputClass, "cursor-pointer appearance-none pr-10")}
                aria-invalid={!!errors.eventType}
                aria-describedby={errors.eventType ? "eventType-error" : undefined}
              >
                <option value="" disabled>
                  {t.selectEvent}
                </option>
                {eventTypes.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <SelectChevron />
            </Field>
            <Field name="eventDate" label={t.eventDate} error={errors.eventDate}>
              <input id="eventDate" name="eventDate" type="date" defaultValue={defaults?.eventDate} className={inputClass} />
            </Field>
            <Field name="guests" label={t.guests} error={errors.guests}>
              <select
                id="guests"
                name="guests"
                defaultValue={defaults?.guests ?? ""}
                className={cn(inputClass, "cursor-pointer appearance-none pr-10")}
              >
                <option value="">{t.approxGuests}</option>
                {t.guestOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <SelectChevron />
            </Field>
            <Field name="budget" label={t.budget} error={errors.budget}>
              <select id="budget" name="budget" defaultValue="" className={cn(inputClass, "cursor-pointer appearance-none pr-10")}>
                <option value="">{t.selectRange}</option>
                {t.budgetOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <SelectChevron />
            </Field>
            <Field name="location" label={t.location} error={errors.location}>
              <input
                id="location"
                name="location"
                defaultValue={defaults?.location}
                placeholder={t.locationPlaceholder}
                className={inputClass}
                aria-invalid={!!errors.location}
              />
            </Field>
            <Field name="message" label={t.message} error={errors.message} className="sm:col-span-2">
              <textarea
                id="message"
                name="message"
                rows={defaults?.message ? 9 : 4}
                defaultValue={defaults?.message}
                placeholder={t.messagePlaceholder}
                className={cn(inputClass, "resize-y")}
                aria-invalid={!!errors.message}
              />
            </Field>

            {/* Honeypot: hidden from people, tempting to bots */}
            <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
              <label htmlFor="company">Company</label>
              <input id="company" name="company" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:col-span-2 sm:flex-row">
              <button
                type="submit"
                disabled={status === "submitting"}
                className={buttonClass({ size: "lg", className: "flex-1" })}
              >
                {status === "submitting" ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> {t.sending}
                  </>
                ) : (
                  <>
                    {t.send} <Send className="size-4" />
                  </>
                )}
              </button>
              {has.whatsapp && (
                <button
                  type="button"
                  onClick={sendViaWhatsApp}
                  className={buttonClass({ variant: "outline", size: "lg", className: "flex-1" })}
                >
                  <WhatsAppIcon className="size-4 text-whatsapp" /> {t.sendWhatsApp}
                </button>
              )}
            </div>
            <p className="text-[0.9375rem] text-fg-2 sm:col-span-2">{t.privacy}</p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
