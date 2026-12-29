import type { ReactNode } from "react";
import { has, telLink, whatsappLink } from "@/lib/utils";

/*
 * Links to the business phone and WhatsApp. They render nothing until the
 * real number is in config/site.ts, so visitors never reach a dummy number.
 */

export function WhatsAppLink({
  message,
  className,
  children,
  label,
}: {
  message?: string;
  className?: string;
  children: ReactNode;
  label?: string;
}) {
  if (!has.whatsapp) return null;
  return (
    <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>
      {children}
    </a>
  );
}

export function CallLink({ className, children, label }: { className?: string; children: ReactNode; label?: string }) {
  if (!has.phone) return null;
  return (
    <a href={telLink()} className={className} aria-label={label}>
      {children}
    </a>
  );
}
