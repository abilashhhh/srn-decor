import { ArrowLeft } from "lucide-react";
import { getI18n } from "@/i18n/server";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";

export default async function NotFound() {
  const { dict } = await getI18n();
  const t = dict.notFound;

  return (
    <section className="flex min-h-svh items-center justify-center px-5 pt-24 pb-16 text-center">
      <div>
        <p className="font-display text-[clamp(7rem,24vw,15rem)] leading-none text-gold-deep italic">404</p>
        <div className="kasavu mx-auto mt-2 w-24 text-gold" aria-hidden />
        <h1 className="t-h2 mx-auto mt-8 max-w-2xl text-balance text-ink">{t.title}</h1>
        <p className="mx-auto mt-5 max-w-md leading-relaxed text-muted">{t.body}</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <SmartLink href="/" className={buttonClass({ size: "lg" })}>
            <ArrowLeft className="size-4" /> {t.back}
          </SmartLink>
          <SmartLink href="/contact" className={buttonClass({ variant: "outline", size: "lg" })}>
            {t.contact}
          </SmartLink>
        </div>
      </div>
    </section>
  );
}
