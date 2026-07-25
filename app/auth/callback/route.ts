import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url); const code = url.searchParams.get("code");
  const redirect = NextResponse.redirect(new URL("/inicio", url.origin));
  if (!code) return NextResponse.redirect(new URL("/", url.origin));
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { cookies: { getAll: () => request.cookies.getAll(), setAll: (cookies) => cookies.forEach(({ name, value, options }) => redirect.cookies.set(name, value, options)) } });
  await supabase.auth.exchangeCodeForSession(code);
  return redirect;
}
