import { NextResponse, type NextRequest } from "next/server";
import { sessionClient } from "@/lib/db";
import { absolute } from "@/lib/seo";
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code"),
    hash = request.nextUrl.searchParams.get("token_hash");
  const db = await sessionClient();
  if (db) {
    if (code) {
      const { error } = await db.auth.exchangeCodeForSession(code);
      if (!error)
        return NextResponse.redirect(absolute("/admin/redefinir-senha"));
    } else if (
      hash &&
      request.nextUrl.searchParams.get("type") === "recovery"
    ) {
      const { error } = await db.auth.verifyOtp({
        token_hash: hash,
        type: "recovery",
      });
      if (!error)
        return NextResponse.redirect(absolute("/admin/redefinir-senha"));
    }
  }
  return NextResponse.redirect(absolute("/admin/login?erro=recuperacao"));
}
