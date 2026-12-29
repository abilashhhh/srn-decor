import type { Metadata } from "next";
import { adminPassword, DEV_PASSWORD } from "@/lib/admin/session";
import { ThemeButton } from "@/components/ui/theme";
import { Logo } from "@/components/ui/logo";
import { LoginForm } from "@/components/admin/forms";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const { next } = await searchParams;
  const password = adminPassword();
  const usingDevPassword = !process.env.ADMIN_PASSWORD && password === DEV_PASSWORD;

  return (
    <main className="relative flex min-h-svh items-center justify-center px-5 py-16">
      <ThemeButton label="Switch between light and dark" className="absolute top-4 right-4 text-fg" />
      <div className="w-full max-w-sm">
        <div className="flex justify-center">
          <Logo tagline="Admin portal" />
        </div>
        <div className="kasavu mx-auto mt-8 w-16 text-gold" aria-hidden />
        <div className="mt-8 rounded-2xl border border-hair bg-surface p-6 sm:p-8">
          <h1 className="font-display text-3xl text-fg">Welcome back</h1>
          <p className="mt-1 mb-6 text-sm text-fg-2">Sign in to manage stock, bookings and enquiries.</p>
          {password ? (
            <LoginForm next={typeof next === "string" ? next : undefined} devPassword={usingDevPassword ? DEV_PASSWORD : undefined} />
          ) : (
            <p className="rounded-md border border-hair bg-tint px-4 py-3 text-sm text-fg">
              The admin portal is switched off. Set <code className="font-mono text-[0.8125rem]">ADMIN_PASSWORD</code> in the hosting
              environment to turn it on.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
