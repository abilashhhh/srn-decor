"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import {
  budgetOptions,
  enquirySchema,
  enquiryToText,
  eventTypeOptions,
  guestOptions,
  type EnquiryField,
  type EnquiryInput,
} from "@/lib/enquiry";
import { cn, whatsappLink } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

type Errors = Partial<Record<EnquiryField, string>>;

export type EnquiryDefaults = Partial<Pick<EnquiryInput, "eventType" | "guests" | "message">>;

const inputClass =
  "peer w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-[0.95rem] text-ivory placeholder:text-stone/70 outline-none transition-[border-color,background-color,box-shadow] duration-300 hover:border-white/20 focus:border-gold-300/70 focus:bg-white/[0.05] focus:shadow-[0_0_0_4px_rgb(220_178_92/0.12)] aria-[invalid=true]:border-kumkum/70";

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
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={name} className="text-xs font-semibold tracking-[0.18em] text-sand/80 uppercase">
        {label}
        {required && <span className="text-gold-300"> *</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            id={`${name}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-xs text-[#ff8a9a]"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function readForm(form: HTMLFormElement) {
  const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
  return enquirySchema.safeParse(data);
}

export function EnquiryForm({ defaults }: { defaults?: EnquiryDefaults }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [submitted, setSubmitted] = useState<EnquiryInput | null>(null);

  function validate() {
    if (!formRef.current) return null;
    const result = readForm(formRef.current);
    if (!result.success) {
      const next: Errors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as EnquiryField;
        if (!next[key]) next[key] = issue.message;
      }
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) formRef.current.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return null;
    }
    setErrors({});
    return result.data;
  }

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
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error ?? "Something went wrong");
      setSubmitted(data);
      setStatus("success");
      formRef.current?.reset();
    } catch (err) {
      setStatus("idle");
      toast.error("We couldn't send your enquiry", {
        description: err instanceof Error ? err.message : "Please try WhatsApp instead.",
        action: {
          label: "WhatsApp",
          onClick: () => window.open(whatsappLink(enquiryToText(data)), "_blank", "noopener,noreferrer"),
        },
      });
    }
  }

  function sendViaWhatsApp() {
    const data = validate();
    if (!data) return;
    window.open(whatsappLink(enquiryToText(data)), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" && submitted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[32rem] flex-col items-center justify-center text-center"
            role="status"
          >
            <motion.span
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
              className="flex size-20 items-center justify-center rounded-full bg-gradient-gold text-ink shadow-[0_0_60px_rgb(220_178_92/0.6)]"
            >
              <CheckCircle2 className="size-9" />
            </motion.span>
            <h3 className="mt-8 font-display text-4xl text-ivory">Thank you, {submitted.name.split(" ")[0]}!</h3>
            <p className="mt-3 max-w-md text-sand/80">
              Your enquiry for <span className="text-gold-200">{submitted.eventType}</span> has reached us. We&apos;ll
              get back to you shortly on <span className="text-ivory">{submitted.phone}</span>.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a
                href={whatsappLink(enquiryToText(submitted))}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass({ variant: "whatsapp" })}
              >
                <WhatsAppIcon className="size-4" /> Faster reply on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className={buttonClass({ variant: "outline" })}
              >
                Send another enquiry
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
            className="grid gap-5 sm:grid-cols-2"
            aria-label="Event enquiry form"
          >
            <Field name="name" label="Your name" error={errors.name} required>
              <input
                id="name"
                name="name"
                autoComplete="name"
                placeholder="e.g. Anjali Menon"
                className={inputClass}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
            </Field>
            <Field name="phone" label="Phone / WhatsApp" error={errors.phone} required>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="98XXX XXXXX"
                className={inputClass}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "phone-error" : undefined}
              />
            </Field>
            <Field name="email" label="Email" error={errors.email}>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={inputClass}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
            </Field>
            <Field name="eventType" label="Type of event" error={errors.eventType} required>
              <select
                id="eventType"
                name="eventType"
                defaultValue={defaults?.eventType ?? ""}
                className={cn(inputClass, "cursor-pointer appearance-none")}
                aria-invalid={!!errors.eventType}
                aria-describedby={errors.eventType ? "eventType-error" : undefined}
              >
                <option value="" disabled>
                  Select an event
                </option>
                {eventTypeOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field name="eventDate" label="Event date" error={errors.eventDate}>
              <input id="eventDate" name="eventDate" type="date" className={inputClass} />
            </Field>
            <Field name="guests" label="Guests" error={errors.guests}>
              <select
                id="guests"
                name="guests"
                defaultValue={defaults?.guests ?? ""}
                className={cn(inputClass, "cursor-pointer appearance-none")}
              >
                <option value="">Approximate guests</option>
                {guestOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field name="budget" label="Budget" error={errors.budget}>
              <select id="budget" name="budget" defaultValue="" className={cn(inputClass, "cursor-pointer appearance-none")}>
                <option value="">Select a range</option>
                {budgetOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field name="location" label="Venue / location" error={errors.location}>
              <input
                id="location"
                name="location"
                placeholder="e.g. Auditorium in Ottapalam"
                className={inputClass}
                aria-invalid={!!errors.location}
              />
            </Field>
            <Field name="message" label="Tell us about your event" error={errors.message} className="sm:col-span-2">
              <textarea
                id="message"
                name="message"
                rows={5}
                defaultValue={defaults?.message}
                placeholder="Theme ideas, colours, traditions, anything you have in mind…"
                className={cn(inputClass, "resize-y")}
                aria-invalid={!!errors.message}
              />
            </Field>

            {/* Honeypot: hidden from people, tempting to bots */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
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
                    <Loader2 className="size-4 animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send enquiry <Send className="size-4" />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={sendViaWhatsApp}
                className={buttonClass({ variant: "outline", size: "lg", className: "flex-1" })}
              >
                <WhatsAppIcon className="size-4 text-[#25D366]" /> Send via WhatsApp
              </button>
            </div>
            <p className="text-xs text-stone sm:col-span-2">
              We only use your details to respond to this enquiry. No spam, ever.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
