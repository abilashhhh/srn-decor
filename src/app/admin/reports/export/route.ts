import { fileAccess } from "@/lib/admin/auth";
import { workbook } from "@/lib/admin/excel";
import { file, missing, pdf, refused } from "@/lib/admin/files";
import { categoryName, reportPdf, reportRows } from "@/lib/admin/pdf";
import { bizName } from "@/lib/admin/permissions";
import { report } from "@/lib/admin/reports";
import { getSettings } from "@/lib/admin/settings";
import { isIsoDate } from "@/lib/dates";

const rs = (paise: number) => paise / 100;

/** GET /admin/reports/export?type=xlsx&from=2026-12-01&to=2026-12-31 (or type=pdf) */
export async function GET(request: Request) {
  const who = await fileAccess("reports");
  if (!who) return refused();
  const q = new URL(request.url).searchParams;
  const [from, to] = [q.get("from"), q.get("to")];
  if (!isIsoDate(from) || !isIsoDate(to) || to < from) return missing();
  const { biz, t } = who;
  const r = await report(biz, from, to);
  const name = `srn-${biz}-report-${from}-${to}`;
  if (q.get("type") !== "xlsx") return pdf(await reportPdf(biz, await getSettings(biz), t, r, from, to), name, request);
  const sheets = [
    { name: t("Summary"), rows: [[t(bizName[biz]), `${from} – ${to}`], ...reportRows(t, r).map(([label, n]) => [label, rs(n)])] },
    { name: t("Day by day"), rows: [[t("Date"), t("Collected"), t("Expenses"), t("Wages")], ...r.daily.map((d) => [d.date, rs(d.collected), rs(d.expenses), rs(d.wages)])] },
    { name: t("By month"), rows: [[t("Month"), t("Collected"), t("Expenses"), t("Wages")], ...r.monthly.map((m) => [m.month, rs(m.collected), rs(m.expenses), rs(m.wages)])] },
    { name: t("Expenses"), rows: [[t("Type"), t("Amount")], ...r.categories.map((c) => [categoryName(t, c.name), rs(c.amount)])] },
    { name: t("Who owes"), rows: [[t("Name"), t("Phone"), t("Since"), t("Amount")], ...r.outstanding.map((o) => [o.name, o.phone, o.since, rs(o.due)])] },
  ];
  return file(workbook(sheets), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", `${name}.xlsx`);
}
