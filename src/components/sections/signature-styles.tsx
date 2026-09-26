import { getStyles } from "@/data/styles";
import { getI18n } from "@/i18n/server";
import { SectionHeading } from "@/components/ui/section-heading";
import { StylePicker } from "@/components/sections/style-picker";

export async function SignatureStyles() {
  const { locale, dict } = await getI18n();
  const t = dict.styles;

  return (
    <section className="py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading align="left" eyebrow={t.eyebrow} title={t.title} highlight={t.highlight} description={t.description} />
        <StylePicker styles={getStyles(locale)} paletteLabel={t.palette} cta={t.cta} />
      </div>
    </section>
  );
}
