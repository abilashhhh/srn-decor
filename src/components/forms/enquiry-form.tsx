"use client";

import { Fragment, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Check, ChevronDown, Loader2, Send } from "lucide-react";
import { useI18n } from "@/i18n/client";
import { enquirySchema, enquiryToText, errorCode, type EnquiryField, type EnquiryInput } from "@/lib/enquiry";
import { cn, whatsappLink } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

type Errors = Partial<Record<EnquiryField, string>>;

export type EnquiryDefaults = Partial<Pick<EnquiryInput, "eventType" | "guests" | "message">>;

const inputClass =
  "peer w-full rounded-none border-0 border-b border-line-strong bg-transparent px-0 py-3 text-[0.98rem] text-ink placeholder:text-muted/60 outline-none transition-colors duration-300 hover:border-ink/50 focus:border-ink aria-[invalid=true]:border-[#a3322f]";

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
      <label htmlFor={name} className="label text-muted">
        {label}
        {required && <span className="text-gold-deep"> *</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${name}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 text-xs text-[#a3322f]"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function SelectChevron() {
  return <ChevronDown className="pointer-events-none absolute right-0 bottom-3.5 size-4 text-muted" aria-hidden />;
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
        action: {
          label: dict.common.whatsapp,
          onClick: () => window.open(whatsappLink(toText(data)), "_blank", "noopener,noreferrer"),
        },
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
          >
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 18, delay: 0.1 }}
              className="flex size-16 items-center justify-center rounded-full border border-gold text-gold-deep"
            >
              <Check className="size-7" strokeWidth={1.5} />
            </motion.span>
            <h3 className="t-h2 mt-8 text-ink">{rich(t.thanks, { name: submitted.name.split(" ")[0] })}</h3>
            <p className="mt-4 max-w-md leading-relaxed text-muted">
              {rich(t.received, {
                event: <span className="text-gold-deep">{submitted.eventType}</span>,
                phone: <span className="text-ink">{submitted.phone}</span>,
              })}
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <a
                href={whatsappLink(toText(submitted))}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass({ variant: "whatsapp" })}
              >
                <WhatsAppIcon className="size-4" /> {t.fasterReply}
              </a>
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
            className="grid gap-x-8 gap-y-8 sm:grid-cols-2"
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
                className={cn(inputClass, "cursor-pointer appearance-none pr-6")}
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
              <input id="eventDate" name="eventDate" type="date" className={inputClass} />
            </Field>
            <Field name="guests" label={t.guests} error={errors.guests}>
              <select
                id="guests"
                name="guests"
                defaultValue={defaults?.guests ?? ""}
                className={cn(inputClass, "cursor-pointer appearance-none pr-6")}
              >
                <option value="">{t.approxGuests}</option>
                {t.guestOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <SelectChevron />
            </Field>
            <Field name="budget" label={t.budget} error={errors.budget}>
              <select id="budget" name="budget" defaultValue="" className={cn(inputClass, "cursor-pointer appearance-none pr-6")}>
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
                placeholder={t.locationPlaceholder}
                className={inputClass}
                aria-invalid={!!errors.location}
              />
            </Field>
            <Field name="message" label={t.message} error={errors.message} className="sm:col-span-2">
              <textarea
                id="message"
                name="message"
                rows={4}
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
              <button
                type="button"
                onClick={sendViaWhatsApp}
                className={buttonClass({ variant: "outline", size: "lg", className: "flex-1" })}
              >
                <WhatsAppIcon className="size-4 text-whatsapp group-hover/btn:text-ivory" /> {t.sendWhatsApp}
              </button>
            </div>
            <p className="-mt-3 text-xs text-muted sm:col-span-2">{t.privacy}</p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
