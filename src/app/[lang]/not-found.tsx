import { ArrowLeft } from "lucide-react";
import { getI18n } from "@/i18n/server";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";

export default async function NotFound() {
  const { dict } = await getI18n();
  const t = dict.notFound;

  return (
    <section className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-band px-5 pt-24 pb-16 text-center text-on-band [--focus:var(--band-accent)]">
      <div>
        <p className="font-display text-[clamp(6rem,18vw,11rem)] leading-none text-band-accent">404</p>
        <h1 className="t-h2 mx-auto mt-6 max-w-2xl text-balance">{t.title}</h1>
        <p className="mx-auto mt-5 max-w-md text-on-band-2">{t.body}</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <SmartLink href="/" className={buttonClass({ variant: "band", size: "lg" })}>
            <ArrowLeft className="size-4" /> {t.back}
          </SmartLink>
          <SmartLink href="/contact" className={buttonClass({ variant: "outline-band", size: "lg" })}>
            {t.contact}
          </SmartLink>
        </div>
      </div>
    </section>
  );
}
