import { z } from "zod";
import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin-auth";
import { anonymousClient, serverWriter } from "@/lib/db";

export const dynamic = "force-dynamic";
const missing = () =>
  new NextResponse(null, {
    status: 404,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = z.uuid().safeParse((await params).id);
  const publicClient = anonymousClient();
  if (!id.success || !publicClient) return missing();
  const result = await publicClient.rpc("media_is_public", { asset: id.data });
  const db =
    result.data === true && !result.error
      ? serverWriter()
      : (await getAdmin())?.db;
  if (!db) return missing();
  const { data: asset } = await db
    .from("media_assets")
    .select("storage_path")
    .eq("id", id.data)
    .maybeSingle();
  if (!asset) return missing();
  const { data: file, error } = await db.storage
    .from("editorial")
    .download(asset.storage_path);
  if (error || !file) return missing();
  return new NextResponse(file, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
