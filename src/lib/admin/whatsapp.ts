import "server-only";

/*
 * Optional: a WhatsApp message to the owner for approvals and important
 * changes, through Meta's official WhatsApp Cloud API. Off unless all of
 * these are set; the portal works fully without it.
 *
 *   WHATSAPP_TOKEN, WHATSAPP_PHONE_ID, WHATSAPP_ADMIN_TO (digits with country code)
 *   WHATSAPP_TEMPLATE  an approved template with one text variable
 *
 * Meta only allows messages that start a chat to use an approved template.
 */
export async function sendWhatsAppAlert(text: string) {
  const { WHATSAPP_TOKEN: token, WHATSAPP_PHONE_ID: from, WHATSAPP_ADMIN_TO: to, WHATSAPP_TEMPLATE: template } = process.env;
  if (!token || !from || !to || !template) return;
  const base = process.env.WHATSAPP_API_URL ?? "https://graph.facebook.com/v25.0";
  try {
    const res = await fetch(`${base}/${from}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG ?? "en" },
          components: [{ type: "body", parameters: [{ type: "text", text: text.replace(/\s+/g, " ").slice(0, 300) }] }],
        },
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[whatsapp] alert failed:", res.status, (await res.text()).slice(0, 300));
  } catch (error) {
    console.error("[whatsapp] alert failed:", error);
  }
}
