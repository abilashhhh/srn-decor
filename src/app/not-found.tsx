import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FairyLights } from "@/components/ui/fairy-lights";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-svh items-center justify-center overflow-hidden px-5 text-center">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgb(195_149_56/0.18),transparent_60%)]" />
      <FairyLights className="-z-10" />
      <div>
        <p className="font-display text-[clamp(7rem,25vw,16rem)] leading-none font-semibold text-gradient-gold">404</p>
        <h1 className="mt-2 font-display text-3xl text-ivory sm:text-5xl">This page floated away like a balloon.</h1>
        <p className="mx-auto mt-4 max-w-md text-sand/80">
          The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back to the celebration.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClass({ size: "lg" })}>
            <ArrowLeft className="size-4" /> Back to home
          </Link>
          <Link href="/contact" className={buttonClass({ variant: "outline", size: "lg" })}>
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
