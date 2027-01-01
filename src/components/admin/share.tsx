"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Loader2, Printer, Share2 } from "lucide-react";
import { toast } from "sonner";
import { act } from "@/app/admin/actions";
import { useAdmin, useT } from "@/components/admin/i18n";
import type { Lang } from "@/lib/admin/i18n";
import { adminButton } from "@/components/admin/ui";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { whatsappTo } from "@/lib/utils";

/**
 * Sends the PDF itself through the phone's own share sheet, where WhatsApp
 * is one tap away. Browsers only open that sheet straight after a tap, so the
 * file is fetched beforehand. On a computer without a share sheet, the PDF is
 * downloaded and the customer's chat is opened to attach it to.
 */
export function SharePdf({ url, name, lang, phone, invoiceId }: { url: string; name: string; lang: Lang; phone?: string; invoiceId?: number }) {
  const filename = lang === "ml" ? `${name}-Malayalam.pdf` : `${name}.pdf`;
  const t = useT();
  const { biz } = useAdmin();
  const file = useRef<File | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const stop = new AbortController();
    fetch(`${url}?lang=${lang}`, { signal: stop.signal, cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        file.current = new File([await res.blob()], filename, { type: "application/pdf" });
        setState("ready");
      })
      .catch(() => !stop.signal.aborted && setState("failed"));
    return () => stop.abort();
  }, [url, lang, filename]);

  async function noteShared() {
    if (!invoiceId) return;
    const data = new FormData();
    data.set("op", "invoice.shared");
    data.set("id", String(invoiceId));
    data.set("biz", biz);
    await act({}, data);
  }

  function save(pdf: File) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(pdf);
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  }

  async function share(whatsapp: boolean) {
    const pdf = file.current;
    if (!pdf) return toast.error(t("The PDF couldn't be loaded. Check your connection and reload."));
    if (navigator.canShare?.({ files: [pdf] })) {
      try {
        await navigator.share({ files: [pdf], title: filename });
        await noteShared();
      } catch (error) {
        // Closing the share sheet isn't a mistake.
        if ((error as Error).name !== "AbortError") save(pdf);
      }
      return;
    }
    save(pdf);
    if (whatsapp) {
      window.open(whatsappTo(phone ?? ""), "_blank", "noopener");
      toast.info(t("The PDF is downloaded. Attach it in the WhatsApp chat."));
      await noteShared();
    }
  }

  return (
    <div className="no-print space-y-2">
      <button type="button" onClick={() => share(true)} disabled={state === "loading"} className={adminButton({ variant: "whatsapp", className: "min-h-14 w-full text-[1.0625rem]" })}>
        {state === "loading" ? <Loader2 className="size-5 animate-spin" /> : <WhatsAppIcon className="size-6" />}
        {t("Share PDF on WhatsApp")}
      </button>
      <div className="flex flex-wrap gap-2">
        <a href={`${url}?lang=${lang}&download=1`} download={filename} className={adminButton({ variant: "secondary", className: "flex-1 px-3" })}>
          <Download className="size-5 shrink-0" /> {t("Download")}
        </a>
        <a href={`${url}?lang=${lang}`} target="_blank" rel="noopener" className={adminButton({ variant: "secondary", className: "flex-1 px-3" })}>
          <Printer className="size-5 shrink-0" /> {t("Print")}
        </a>
        <button type="button" onClick={() => share(false)} disabled={state === "loading"} className={adminButton({ variant: "secondary", className: "flex-1 px-3" })}>
          <Share2 className="size-5 shrink-0" /> {t("Share")}
        </button>
      </div>
    </div>
  );
}
