import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { languageNames } from "@/i18n/config";
import { isDatabaseConfigured } from "@/lib/db/client";
import { saveEnquiry } from "@/lib/admin/enquiries";
import { en } from "@/i18n/dictionaries/en";
import { enquirySchema, enquiryToText, formatDate, type EnquiryInput } from "@/lib/enquiry";

/** Enquiries reach the business in English labels, whatever language the visitor used. */
const toText = (data: EnquiryInput) => enquiryToText(data, en.form.text);

/*
 * POST /api/enquiry
 *
 * Validates an enquiry and delivers it through whichever channels are
 * configured in the environment (see .env.example):
 *   • Email via Resend      → RESEND_API_KEY + ENQUIRY_TO_EMAIL
 *   • Any webhook (Google Sheets Apps Script, Zapier, Make, Slack…)
 *                           → ENQUIRY_WEBHOOK_URL
 *   • The admin portal's Enquiries inbox (whenever a database is available)
 * With nothing configured (local development) the enquiry is logged to
 * the server console.
 */

// Simple per-IP rate limit. Resets when the server restarts, which is fine
// for a small business site; use a shared store (e.g. Upstash) at scale.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_REQUESTS;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function emailHtml(data: EnquiryInput) {
  const rows: [string, string | undefined][] = [
    ["Name", data.name],
    ["Phone", data.phone],
    ["WhatsApp", data.whatsapp],
    ["Email", data.email],
    ["Event", data.eventType],
    ["Date", data.eventDate ? formatDate(data.eventDate) : undefined],
    ["Guests", data.guests],
    ["Budget", data.budget],
    ["Venue / location", data.location],
    ["Message", data.message],
    ["Language", data.locale ? languageNames[data.locale] : undefined],
  ];
  const body = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;color:#9a9083;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:8px 12px;color:#1b1815">${escapeHtml(v!).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");
  return `<div style="font-family:Arial,sans-serif;max-width:560px">
  <h2 style="color:#9c7426;margin:0 0 16px">New enquiry — ${escapeHtml(siteConfig.name)}</h2>
  <table style="border-collapse:collapse;width:100%;background:#fbf7ee;border-radius:8px">${body}</table>
  <p style="color:#9a9083;font-size:12px;margin-top:16px">Sent from the website enquiry form.</p>
</div>`;
}

async function sendEmail(data: EnquiryInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  if (!apiKey || !to) return "skipped" as const;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ENQUIRY_FROM_EMAIL ?? `${siteConfig.name} Website <onboarding@resend.dev>`,
      to: to.split(",").map((s) => s.trim()),
      reply_to: data.email || undefined,
      subject: `New enquiry: ${data.eventType} — ${data.name}`,
      html: emailHtml(data),
      text: toText(data),
    }),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}: ${await res.text()}`);
  return "sent" as const;
}

async function sendWebhook(data: EnquiryInput) {
  const url = process.env.ENQUIRY_WEBHOOK_URL;
  if (!url) return "skipped" as const;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, company: undefined, text: toText(data), receivedAt: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
  return "sent" as const;
}

/** Keeps a copy in the admin portal's Enquiries inbox. */
async function storeEnquiry(data: EnquiryInput) {
  if (!isDatabaseConfigured()) return "skipped" as const;
  await saveEnquiry(data);
  return "sent" as const;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { ok: false, code: "rateLimited" },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "invalidRequest" }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      // Validation messages are error keys the browser translates (see lib/enquiry.ts).
      { ok: false, code: parsed.error.issues[0]?.message ?? "generic" },
      { status: 422 },
    );
  }

  const data = parsed.data;

  // Honeypot filled in → almost certainly a bot. Pretend it worked.
  if (data.company) return NextResponse.json({ ok: true });

  const results = await Promise.allSettled([sendEmail(data), sendWebhook(data), storeEnquiry(data)]);
  const failures = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
  const delivered = results.some((r) => r.status === "fulfilled" && r.value === "sent");

  failures.forEach((f) => console.error("[enquiry] delivery failed:", f.reason));

  if (!delivered && failures.length > 0) {
    return NextResponse.json(
      { ok: false, code: "unavailable" },
      { status: 502 },
    );
  }

  if (!delivered) {
    console.info(`[enquiry] No delivery channel configured. Enquiry received:\n${toText(data)}`);
    // In production, never pretend success when the lead would be lost —
    // the form then offers WhatsApp instead.
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { ok: false, code: "notConfigured" },
        { status: 503 },
      );
    }
  }

  return NextResponse.json({ ok: true });
}
