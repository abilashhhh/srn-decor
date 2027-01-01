import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { savePrefs } from "@/app/admin/actions";
import { LoginForm } from "@/components/admin/forms";
import { LogoMark } from "@/components/ui/logo";
import { ThemeButton } from "@/components/ui/theme";
import { currentUser, needsSetup, screenPrefs, setupPassword } from "@/lib/admin/auth";
import { makeT } from "@/lib/admin/i18n";
import { isDatabaseConfigured } from "@/lib/db/client";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await currentUser()) redirect("/admin");
  const [{ next }, { lang }, first] = await Promise.all([searchParams, screenPrefs(), needsSetup()]);
  const t = makeT(lang);
  const ready = isDatabaseConfigured() && (!first || setupPassword());

  return (
    <main className="relative flex min-h-svh items-center justify-center px-4 py-16">
      <ThemeButton label={t("Light or dark")} className="absolute top-3 right-3" />
      <div className="w-full max-w-sm">
        <LogoMark className="mx-auto size-20" />
        <h1 className="mt-4 text-center text-2xl font-bold">SRN</h1>
        <p className="text-center text-fg-2">{t("Decorations")} · {t("Scaffoldings")}</p>

        <form action={savePrefs} className="mx-auto mt-5 grid max-w-56 grid-cols-2 gap-1 rounded-xl bg-tint p-1">
          {(["en", "ml"] as const).map((l) => (
            <button key={l} name="lang" value={l} lang={l} aria-pressed={l === lang} className={cn("min-h-10 cursor-pointer rounded-lg font-semibold", l === lang ? "bg-surface text-fg shadow-sm" : "text-fg-2")}>
              {l === "en" ? "English" : "മലയാളം"}
            </button>
          ))}
        </form>

        <div className="mt-5 rounded-2xl border border-hair bg-surface p-5">
          {ready ? (
            <>
              {first && <p className="mb-4 rounded-xl bg-info-soft px-4 py-3 text-[0.9375rem] text-info">{t("First time here: use the username admin and the admin password you already have.")}</p>}
              <LoginForm next={typeof next === "string" ? next : undefined} first={first} />
            </>
          ) : (
            <p className="text-[0.9375rem]">
              {t("The admin portal is switched off. It needs these settings on the server:")} <code className="font-mono text-[0.875rem]">ADMIN_PASSWORD, TURSO_DATABASE_URL, TURSO_AUTH_TOKEN</code>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
