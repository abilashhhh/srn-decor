"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { makeT, type Lang } from "@/lib/admin/i18n";
import type { Biz } from "@/lib/admin/permissions";

const Context = createContext<{ lang: Lang; biz: Biz }>({ lang: "en", biz: "decor" });

/** Gives the interactive parts the language and the business on screen. */
export function AdminProvider({ lang, biz, children }: { lang: Lang; biz: Biz; children: ReactNode }) {
  const value = useMemo(() => ({ lang, biz }), [lang, biz]);
  return <Context value={value}>{children}</Context>;
}

export const useAdmin = () => useContext(Context);

export function useT() {
  const { lang } = useAdmin();
  return useMemo(() => makeT(lang), [lang]);
}
