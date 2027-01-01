import "server-only";
import type { Row } from "@libsql/client";
import { getDb } from "@/lib/db/client";
import type { Biz } from "@/lib/admin/permissions";

const num = (v: unknown) => Number(v ?? 0);
const str = (v: unknown) => (v == null ? "" : String(v));

export type Employee = {
  id: number; business: Biz | "both"; code: string; name: string; nameMl: string; phone: string; address: string; joined: string; dailyWage: number; notes: string; active: boolean;
  deletedAt: string | null; photo: string | null; userId: number | null;
  /** In this business: unpaid wages over all time. */
  pending: number;
};
export type Day = {
  id: number; employeeId: number; business: Biz; date: string; status: "present" | "half" | "absent"; checkIn: string; checkOut: string; wage: number; note: string;
  paid: number; pending: number; minutes: number | null;
};

const toEmployee = (r: Row): Employee => ({
  id: num(r.id), business: str(r.business) as Employee["business"], code: str(r.code), name: str(r.name), nameMl: str(r.name_ml), phone: str(r.phone), address: str(r.address), joined: str(r.joined),
  dailyWage: num(r.daily_wage), notes: str(r.notes), active: num(r.active) === 1, deletedAt: r.deleted_at == null ? null : str(r.deleted_at), photo: r.photo == null ? null : str(r.photo),
  userId: r.user_id == null ? null : num(r.user_id), pending: num(r.pending),
});

/** Minutes worked. Finishing after midnight counts into the next day. */
export function minutesWorked(from: string, to: string) {
  if (!from || !to) return null;
  const at = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  return (at(to) - at(from) + 1440) % 1440;
}

const toDay = (r: Row): Day => {
  const [wage, paid, checkIn, checkOut] = [num(r.wage), num(r.paid), str(r.check_in), str(r.check_out)];
  return {
    id: num(r.id), employeeId: num(r.employee_id), business: str(r.business) as Biz, date: str(r.date), status: str(r.status) as Day["status"], checkIn, checkOut, wage, note: str(r.note),
    paid, pending: Math.max(0, wage - paid), minutes: minutesWorked(checkIn, checkOut),
  };
};

const paidFor = `COALESCE((SELECT SUM(w.amount) FROM wage_payments w WHERE w.employee_id = a.employee_id AND w.work_date = a.date AND w.business = a.business AND w.deleted_at IS NULL), 0)`;

const select = `SELECT e.*, (SELECT updated_at FROM pictures WHERE kind = 'employee' AND ref = CAST(e.id AS TEXT)) AS photo,
  (SELECT id FROM users WHERE employee_id = e.id) AS user_id,
  (SELECT COALESCE(SUM(MAX(0, a.wage - ${paidFor})), 0) FROM attendance a WHERE a.employee_id = e.id AND a.business = :biz) AS pending
  FROM employees e`;

export async function listEmployees(biz: Biz) {
  const { rows } = await (await getDb()).execute({
    sql: `${select} WHERE e.business IN (:biz, 'both') AND e.deleted_at IS NULL ORDER BY e.active DESC, e.name COLLATE NOCASE`,
    args: { biz },
  });
  return rows.map(toEmployee);
}

export async function getEmployee(biz: Biz, id: number) {
  const { rows } = await (await getDb()).execute({ sql: `${select} WHERE e.id = :id AND e.business IN (:biz, 'both')`, args: { biz, id } });
  return rows[0] ? toEmployee(rows[0]) : null;
}

/** One day for everyone. Shared employees include days marked in the other business. */
export async function dayAttendance(date: string) {
  const { rows } = await (await getDb()).execute({ sql: `SELECT a.*, ${paidFor} AS paid FROM attendance a WHERE a.date = ?`, args: [date] });
  return new Map(rows.map((r) => [num(r.employee_id), toDay(r)]));
}

export async function attendanceBetween(biz: Biz, from: string, to: string, employeeId = 0) {
  const { rows } = await (await getDb()).execute({
    sql: `SELECT a.*, ${paidFor} AS paid FROM attendance a WHERE a.business = :biz AND a.date BETWEEN :from AND :to AND (:employee = 0 OR a.employee_id = :employee) ORDER BY a.date DESC`,
    args: { biz, from, to, employee: employeeId },
  });
  return rows.map(toDay);
}

export async function getDay(biz: Biz, id: number) {
  const { rows } = await (await getDb()).execute({ sql: `SELECT a.*, ${paidFor} AS paid FROM attendance a WHERE a.id = ? AND a.business = ?`, args: [id, biz] });
  return rows[0] ? toDay(rows[0]) : null;
}

export type WagePayment = { id: number; employeeId: number; employee: string; workDate: string; payDate: string; amount: number; method: string; note: string; by: string };

/** Wage payments made in a period (by the day the money was paid). */
export async function wagePayments(biz: Biz, from: string, to: string, employeeId = 0): Promise<WagePayment[]> {
  const { rows } = await (await getDb()).execute({
    sql: `SELECT w.*, e.name FROM wage_payments w JOIN employees e ON e.id = w.employee_id
          WHERE w.business = :biz AND w.pay_date BETWEEN :from AND :to AND w.deleted_at IS NULL AND (:employee = 0 OR w.employee_id = :employee) ORDER BY w.pay_date DESC, w.id DESC`,
    args: { biz, from, to, employee: employeeId },
  });
  return rows.map((r) => ({
    id: num(r.id), employeeId: num(r.employee_id), employee: str(r.name), workDate: str(r.work_date), payDate: str(r.pay_date), amount: num(r.amount), method: str(r.method), note: str(r.note), by: str(r.created_by),
  }));
}
