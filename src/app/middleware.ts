// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createMiddlewareClient } from "@supabase/auth-helpers-nextjs";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();

  // cria supabase atrelado aos cookies da request/response
  const supabase = createMiddlewareClient({ req, res });
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, searchParams } = req.nextUrl;
  const isAuthRoute = pathname === "/login";
  const isProtected = pathname.startsWith("/dashboard");

  // 1) Bloqueia rotas protegidas se não logado
  if (!user && isProtected) {
    const redirectUrl = req.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("redirect", pathname + (searchParams.size ? `?${searchParams}` : ""));
    return NextResponse.redirect(redirectUrl);
  }

  // 2) Evita visitar /login quando já está logado
  if (user && isAuthRoute) {
    const redirectUrl = req.nextUrl.clone();
    // redireciona para a home do dashboard (ajuste se tiver outra)
    redirectUrl.pathname = "/dashboard";
    return NextResponse.redirect(redirectUrl);
  }

  return res;
}

// Aplica somente nessas rotas
export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};