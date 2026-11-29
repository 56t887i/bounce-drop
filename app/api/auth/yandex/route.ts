import { NextResponse } from "next/server";
import { authCookieOptions, createOAuthState, getOAuthConfig, stateCookieName } from "@/lib/yandex-auth";
export const runtime = "nodejs";
export async function GET(request: Request) {
 try {
  const config = getOAuthConfig(), state = createOAuthState(), url = new URL("https://oauth.yandex.ru/authorize");
  url.searchParams.set("response_type", "code"); url.searchParams.set("client_id", config.clientId);
  url.searchParams.set("redirect_uri", config.redirectUri); url.searchParams.set("scope", "login:info login:avatar"); url.searchParams.set("state", state);
  const response = NextResponse.redirect(url); response.cookies.set(stateCookieName(), state, { ...authCookieOptions, maxAge: 600 }); return response;
 } catch { return NextResponse.redirect(new URL("/?auth=not-configured", request.url)); }
}
