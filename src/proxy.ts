import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { publishableKey, supabaseUrl } from "@/lib/env";

const openPaths = new Set([
  "/admin/login",
  "/admin/recuperar-senha",
  "/admin/auth",
]);

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const open = openPaths.has(request.nextUrl.pathname);
  function login() {
    const redirect = NextResponse.redirect(
      new URL("/admin/login", request.url),
    );
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    redirect.headers.set("X-Robots-Tag", "noindex, nofollow");
    return redirect;
  }
  if (!supabaseUrl || !publishableKey) return open ? response : login();
  const db = createServerClient(supabaseUrl, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, headers) {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        items.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([key, value]) =>
          response.headers.set(key, value),
        );
      },
    },
  });
  if (open) {
    await db.auth.getClaims();
    return response;
  }
  const { data, error } = await db.auth.getClaims();
  if (error || !data?.claims.sub) return login();
  const { data: role } = await db
    .from("roles")
    .select("role")
    .eq("user_id", data.claims.sub)
    .maybeSingle();
  return role?.role === "admin" ? response : login();
}
export const config = { matcher: ["/admin/:path*"] };
