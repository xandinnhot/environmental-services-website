import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { serverWriter } from "./db";
export async function takeSlot(channel: string) {
  const db = serverWriter(),
    secret = process.env.RATE_LIMIT_SECRET;
  if (!db || !secret) return null;
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "loopback";
  const fingerprint = createHmac("sha256", secret).update(ip).digest("hex");
  const { data, error } = await db.rpc("take_submission_slot", {
    fingerprint,
    channel,
  });
  return error ? null : data === true;
}
