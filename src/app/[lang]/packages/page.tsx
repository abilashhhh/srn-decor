import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteConfig } from "@/config/site";
import { estimatorAddons, estimatorEvents, estimatorTiers, guestRange } from "@/data/estimator";
import { isLocale, localizePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { Packages } from "@/components/sections/packages";
import { EstimatorSection } from "@/components/sections/estimator-section";
import { DesignerTeaser } from "@/components/sections/designer-teaser";
import { CTA } from "@/components/sections/cta";

export async function generateMetadata({ params }: PageProps<"/[lang]/packages">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata({ locale: lang, path: "/packages", ...getDictionary(lang).meta.packages });
}

export default async function PackagesPage({ searchParams }: PageProps<"/[lang]/packages">) {
  const { locale, dict } = await getI18n();
  if (!siteConfig.show.packages && !siteConfig.show.estimator) redirect(localizePath(locale, "/services"));
  const t = dict.pages.packages;
  const sp = await searchParams;

  // Choices carried over from the stage designer.
  const guests = Number(sp.guests);
  const chosen = typeof sp.addons === "string" ? sp.addons.split(",") : undefined;
  const start = {
    eventId: estimatorEvents.find((e) => e.id === sp.event)?.id,
    tierId: estimatorTiers.find((x) => x.id === sp.package)?.id,
    guests: guests >= guestRange.min && guests <= guestRange.max ? guests : undefined,
    addons: chosen && estimatorAddons.filter((a) => chosen.includes(a.id)).map((a) => a.id),
  };

  return (
    <>
      <PageHeader
        title={t.title}
        highlight={t.highlight}
        description={t.description}
        image="1587271636175-90d58cdad458"
        position="50% 35%"
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.packages }]}
      />
      {siteConfig.show.packages && <Packages heading={false} />}
      {siteConfig.show.estimator && <EstimatorSection start={start} />}
      <DesignerTeaser />
      <CTA />
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.common.home, path: "/" },
          { name: dict.nav.packages, path: "/packages" },
        ])}
      />
    </>
  );
}
