import { MapPin } from "lucide-react";
import { serviceAreas } from "@/data/content";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";

/** Approximate real bearings from Palakkad, plotted on the radar (in %). */
const radarPoints = [
  { name: "Thrissur", left: 19, top: 68 },
  { name: "Coimbatore", left: 72, top: 35 },
  { name: "Ottapalam", left: 31, top: 51 },
  { name: "Mannarkkad", left: 37, top: 35 },
  { name: "Malappuram", left: 10, top: 31 },
  { name: "Nemmara", left: 47, top: 64 },
  { name: "Chittur", left: 58, top: 56 },
  { name: "Pattambi", left: 18, top: 45 },
];

export function ServiceAreas() {
  return (
    <section className="relative py-24 sm:py-32">
      <div className="container-x grid items-center gap-16 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Where we work"
            title="Based in Palakkad,"
            highlight="celebrating everywhere."
            description="Our crew travels across Palakkad district and neighbouring Thrissur, Malappuram and Coimbatore. Planning something further away? Just ask."
          />
          <Reveal delay={0.15}>
            <ul className="mt-10 flex flex-wrap gap-2">
              {serviceAreas.map((area) => (
                <li
                  key={area}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm text-sand transition-colors hover:border-gold-400/50 hover:text-gold-100"
                >
                  <MapPin className="size-3.5 text-gold-400" aria-hidden />
                  {area}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[32rem]">
            {[100, 75, 50, 25].map((size) => (
              <div
                key={size}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold-400/15"
                style={{ width: `${size}%`, height: `${size}%` }}
              />
            ))}
            <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgb(220_178_92/0.1),transparent_65%)]" />
            <div className="absolute top-1/2 left-0 h-px w-full bg-gold-400/10" />
            <div className="absolute top-0 left-1/2 h-full w-px bg-gold-400/10" />
            {/* Radar sweep */}
            <div className="absolute inset-0 animate-[spin_7s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,transparent_300deg,rgb(236_202_122/0.35)_360deg)]" />

            {radarPoints.map((p, i) => (
              <div key={p.name} className="absolute" style={{ left: `${p.left}%`, top: `${p.top}%` }}>
                <span className="relative flex size-2.5 -translate-x-1/2 -translate-y-1/2">
                  <span
                    className="absolute inset-0 animate-pulse-ring rounded-full bg-gold-300"
                    style={{ animationDelay: `${i * 0.3}s` }}
                  />
                  <span className="relative size-2.5 rounded-full bg-gold-300" />
                </span>
                <span className="absolute top-1 left-2 text-[0.65rem] font-medium tracking-wide whitespace-nowrap text-sand/80 sm:text-xs">
                  {p.name}
                </span>
              </div>
            ))}

            <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-[calc(50%+0.9rem)] flex-col-reverse items-center">
              <span className="relative flex size-12 items-center justify-center rounded-full bg-gradient-gold text-ink shadow-[0_0_50px_rgb(220_178_92/0.7)]">
                <span className="absolute inset-0 animate-pulse-ring rounded-full bg-gold-300" />
                <MapPin className="relative size-5" />
              </span>
              <span className="mb-2 font-display text-lg text-ivory">Palakkad</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
