import { timingSafeEqual } from "node:crypto";
import { dailyWork } from "@/lib/admin/backup";

/**
 * GET /api/cron/daily: the daily backup and overdue reminders, called by
 * Vercel's scheduler (see vercel.json), which sends CRON_SECRET with it.
 * Without that secret set, the same work still runs when someone opens the portal.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (!secret || given.length !== expected.length || !timingSafeEqual(given, expected)) return new Response("Not allowed.", { status: 401 });
  await dailyWork(true);
  return Response.json({ ok: true });
}
