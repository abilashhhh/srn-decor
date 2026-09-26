import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";
import { telLink, unsplash, whatsappLink } from "@/lib/utils";
import { FairyLights } from "@/components/ui/fairy-lights";
import { Magnetic, Reveal, WordReveal } from "@/components/ui/motion";
import { SmartLink } from "@/components/ui/smart-link";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/brand-icons";

export function CTA({
  title = "Let's make your celebration",
  highlight = "unforgettable.",
}: {
  title?: string;
  highlight?: string;
}) {
  return (
    <section className="py-16 sm:py-24">
      <div className="container-x">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2.5rem] border border-gold-400/25 px-6 py-20 text-center sm:px-12 sm:py-28">
            <Image
              src={unsplash("1744804298431-57953e4eaba0", 2000)}
              alt=""
              fill
              sizes="(min-width: 1280px) 80rem, 100vw"
              className="-z-20 object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(11_9_8/0.6),rgb(11_9_8/0.92)_75%)]" />
            <FairyLights className="-z-10" density={0.8} />

            <p lang="ml" className="font-malayalam text-base text-gold-200/90 sm:text-lg">
              {siteConfig.taglineMl}
            </p>
            <h2 className="mx-auto mt-4 max-w-4xl font-display text-4xl leading-[1.05] font-medium text-balance sm:text-6xl lg:text-7xl">
              <WordReveal text={title} />{" "}
              <WordReveal
                text={highlight}
                delay={title.split(" ").length * 0.06}
                wordClassName="italic text-gradient-gold"
              />
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base text-sand/85 sm:text-lg">
              Tell us your date and dream — we&apos;ll reply with ideas and availability, usually within a few hours.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Magnetic>
                <SmartLink href="/contact" className={buttonClass({ size: "lg" })}>
                  Book a free consultation <ArrowRight className="size-4" />
                </SmartLink>
              </Magnetic>
              <a
                href={whatsappLink("Hello SRN Decorations! I'd like to plan an event.")}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass({ variant: "whatsapp", size: "lg" })}
              >
                <WhatsAppIcon className="size-5" /> WhatsApp
              </a>
              <a href={telLink()} className={buttonClass({ variant: "outline", size: "lg" })}>
                <Phone className="size-4" /> Call now
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
