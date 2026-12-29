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
        <p className="font-display text-[clamp(6rem,18vw,11rem)] leading-none text-brand ">404</p>
        <h1 className="t-h2 mx-auto mt-6 max-w-2xl text-balance text-fg">{t.title}</h1>
        <p className="mx-auto mt-5 max-w-md text-fg-2">{t.body}</p>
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
