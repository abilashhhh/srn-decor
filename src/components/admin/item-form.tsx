import { ChooseOrAdd, Count, Field, Money, PhotoForm, Reason, Submit, TextArea } from "@/components/admin/forms";
import { itemImageUrl } from "@/components/admin/item-photo";
import type { T } from "@/lib/admin/i18n";
import type { Item } from "@/lib/admin/inventory";
import { toInput } from "@/lib/admin/money";
import type { Biz } from "@/lib/admin/permissions";

/** Offered from the start, after the places this business already uses. */
const usual = ["Godown", "Store room", "Shop"] as const;

/** Add or change an item. */
export function ItemForm({ item, categories, places, biz, asks, t }: { item?: Item; categories: string[]; places: string[]; biz: Biz; asks: boolean; t: T }) {
  return (
    <PhotoForm
      op={item ? "item.update" : "item.create"}
      values={{ id: item?.id }}
      withPhoto={!asks}
      photoUrl={item?.imageVersion ? itemImageUrl(item.id, item.imageVersion) : null}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="name" label={t("Name")} defaultValue={item?.name} required />
        <Field name="nameMl" label={t("Malayalam name")} lang="ml" defaultValue={item?.nameMl} />
        <Field name="aliases" label={t("Other names")} hint={t("Anything people call it, separated by commas. Search finds these too.")} defaultValue={item?.aliases} className="sm:col-span-2" />
        <Field name="category" label={t("Category")} list="categories" defaultValue={item?.category} autoComplete="off" />
        <Field name="unit" label={t("Counted in")} placeholder="pcs" defaultValue={item?.unit} />
        {!item && <Count name="total" label={t("How many do you own?")} defaultValue={0} />}
        <Count name="minQty" label={t("Warn when fewer than")} hint={t("0 means no warning")} defaultValue={item?.minQty ?? 0} />
        {biz === "scaff" && <Money name="rate" label={t("Rent per day")} hint={t("For one piece")} defaultValue={item ? toInput(item.rate) : ""} />}
        <ChooseOrAdd
          key={item?.location}
          name="location"
          label={t("Stored at")}
          add={t("Add a new place")}
          defaultValue={item?.location}
          options={[...places.map((p) => ({ value: p, label: p })), ...usual.filter((u) => !places.some((p) => p.toLowerCase() === u.toLowerCase())).map((u) => ({ value: u, label: t(u) }))]}
        />
      </div>
      <datalist id="categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
      <TextArea name="notes" label={t("Notes")} defaultValue={item?.notes} />
      {asks && (
        <div className="space-y-3 rounded-xl bg-warn-soft p-4">
          <p className="text-[0.9375rem] font-medium text-gold-ink">{t("An admin has to approve this change first.")}</p>
          <Reason />
        </div>
      )}
      <Submit>{asks ? t("Send for approval") : item ? t("Save") : t("Add item")}</Submit>
    </PhotoForm>
  );
}
