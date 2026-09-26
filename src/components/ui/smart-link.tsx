"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { scrollToHash } from "@/lib/lenis";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * A Next.js Link that smooth-scrolls to `#section` anchors when they are
 * on the current page, and navigates normally otherwise.
 */
export function SmartLink({ href, onClick, ...props }: Props) {
  const pathname = usePathname();

  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;

    const hashIndex = href.indexOf("#");
    if (hashIndex === -1) return;
    const path = href.slice(0, hashIndex) || pathname;
    const hash = href.slice(hashIndex);
    if (path !== pathname) return;

    if (scrollToHash(hash)) {
      e.preventDefault();
      window.history.replaceState(null, "", hash === "#top" ? pathname : `${pathname}${hash}`);
    }
  }

  return <Link href={href} onClick={handleClick} {...props} />;
}
