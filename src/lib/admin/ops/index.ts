import "server-only";
import { z } from "zod";
import { audit, execute, notify, num, one, op, str, type Ctx, type Op } from "@/lib/admin/core";
import { toUser } from "@/lib/admin/auth";
import { Problem } from "@/lib/admin/i18n";
import { isRecordType, records, snapshot, type Snapshot } from "@/lib/admin/records";
import { billingOps } from "@/lib/admin/ops/billing";
import { bookingOps } from "@/lib/admin/ops/bookings";
import { customerOps } from "@/lib/admin/ops/customers";
import { id, text } from "@/lib/admin/ops/fields";
import { inventoryOps } from "@/lib/admin/ops/inventory";
import { orderOps } from "@/lib/admin/ops/orders";
import { peopleOps } from "@/lib/admin/ops/people";
import { systemOps } from "@/lib/admin/ops/system";

/* Every change the portal can make, by name. */

const base: Record<string, Op> = { ...inventoryOps, ...bookingOps, ...orderOps, ...customerOps, ...billingOps, ...peopleOps, ...systemOps };

// These move on their own (sales, repairs, payments) and don't make a request out of date.
const moving = ["Owned", "In repair", "Damaged", "Paid"];
const settled = (s: Snapshot | null) => JSON.stringify(Object.entries(s ?? {}).filter(([key]) => !moving.includes(key)));

async function pending(ctx: Ctx, requestId: number) {
  const row = await one(ctx.tx, "SELECT * FROM approvals WHERE id = ? AND business = ?", requestId, ctx.biz);
  if (!row || row.status !== "pending") throw new Problem("This request has already been answered.");
  if (!isRecordType(row.record_type)) throw new Problem("This request can't be used any more.");
  return { ...row, type: row.record_type } as typeof row & { type: keyof typeof records };
}

async function decide(ctx: Ctx, requestId: number, status: "approved" | "rejected", note: string) {
  const request = await pending(ctx, requestId);
  const recordId = request.record_id == null ? null : num(request.record_id);
  const requester = await one(ctx.tx, "SELECT * FROM users WHERE id = ?", num(request.requested_by));
  if (!requester) throw new Problem("This request can't be used any more.");
  const label = str(request.label);
  let changed = recordId;

  if (status === "approved") {
    const definition = base[str(request.op)];
    if (!definition) throw new Problem("This request can't be used any more.");
    const input = JSON.parse(str(request.payload)) as { kind?: string };
    if (recordId && (definition.overwrites || input.kind === "correction")) {
      const now = await snapshot(ctx.tx, request.type, recordId, ctx.biz);
      const then = JSON.parse(str(request.before) || "null") as Snapshot | null;
      if (settled(now) !== settled(then) || (input.kind === "correction" && now?.Owned !== then?.Owned)) {
        throw new Problem("This record has changed since the request. Please reject it and ask for a new one.");
      }
    }
    const done = await execute(ctx.tx, str(request.op), definition, input, {
      user: toUser(requester), biz: ctx.biz, reason: str(request.reason), approvedBy: ctx.user,
    });
    changed = done.recordId;
  }

  await ctx.tx.execute({
    sql: "UPDATE approvals SET status = ?, decided_name = ?, decided_at = datetime('now'), decision_note = ?, record_id = COALESCE(record_id, ?) WHERE id = ?",
    args: [status, ctx.user.name, note, changed, requestId],
  });
  await audit(ctx.tx, ctx.user, ctx.biz, { action: `${str(request.op)}.${status}`, type: request.type, id: changed, label, reason: note });
  await notify(ctx.tx, { biz: ctx.biz, kind: `approval.${status}`, label, href: `/admin/approvals?view=done#request-${requestId}`, actor: ctx.user, to: num(request.requested_by) });
}

export const ops: Record<string, Op> = {
  ...base,

  "approval.approve": op({
    record: "approval",
    need: "admin",
    silent: true,
    schema: z.object({ id }),
    async run(ctx, v) {
      await decide(ctx, v.id, "approved", "");
      return { message: "Approved." };
    },
  }),

  "approval.reject": op({
    record: "approval",
    need: "admin",
    silent: true,
    schema: z.object({ id, note: text(300) }),
    async run(ctx, v) {
      if (v.note.length < 3) throw new Problem("Please write a reason.", undefined, "note");
      await decide(ctx, v.id, "rejected", v.note);
      return { message: "Rejected." };
    },
  }),
};
