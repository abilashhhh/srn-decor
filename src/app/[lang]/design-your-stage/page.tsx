import type { Metadata } from "next";
import { getStyles } from "@/data/styles";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getI18n } from "@/i18n/server";
import { breadcrumbJsonLd, JsonLd, pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/ui/page-header";
import { StageDesigner } from "@/components/designer/stage-designer";

export async function generateMetadata({ params }: PageProps<"/[lang]/design-your-stage">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata({ locale: lang, path: "/design-your-stage", ...getDictionary(lang).meta.design });
}

export default async function DesignPage({ searchParams }: PageProps<"/[lang]/design-your-stage">) {
  const { locale, dict } = await getI18n();
  const t = dict.pages.design;
  const { style } = await searchParams;
  const styles = getStyles(locale);
  const initial = styles.find((s) => s.id === style)?.id ?? "kerala";

  return (
    <>
      <PageHeader
        title={t.title}
        highlight={t.highlight}
        description={t.description}
        crumbs={[{ label: dict.common.home, href: "/" }, { label: dict.nav.design }]}
      />
      <section className="pt-0 pb-20 sm:pb-28 lg:pt-12">
        <div className="container-x">
          <StageDesigner key={initial} styles={styles} initialStyle={initial} />
        </div>
      </section>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: dict.common.home, path: "/" },
          { name: dict.nav.design, path: "/design-your-stage" },
        ])}
      />
    </>
  );
}
