"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { stripLocale } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { scrollToHash } from "@/lib/lenis";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * A Next.js Link that
 *  - points internal paths ("/services") at the current language ("/ml/services"), and
 *  - smooth-scrolls to `#section` anchors that are on the current page.
 */
export function SmartLink({ href, onClick, ...props }: Props) {
  const pathname = usePathname();
  const { href: localize } = useI18n();
  const target = localize(href);

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;

    const hashIndex = href.indexOf("#");
    if (hashIndex === -1) return;
    const path = href.slice(0, hashIndex) || stripLocale(pathname);
    const hash = href.slice(hashIndex);
    if (path !== stripLocale(pathname)) return;

    if (scrollToHash(hash)) {
      e.preventDefault();
      const [targetPath] = target.split("#");
      window.history.replaceState(null, "", hash === "#top" ? targetPath || "/" : `${targetPath}${hash}`);
    }
  }

  return <Link href={target} onClick={handleClick} {...props} />;
}
