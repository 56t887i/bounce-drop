import { NextResponse } from "next/server";
import { authCookieOptions, createSession, getOAuthConfig, sessionCookieName, stateCookieName, type YandexProfile } from "@/lib/yandex-auth";
export const runtime = "nodejs";
type TokenResponse = { access_token?: string };
type YandexInfo = { id?: string | number; login?: string; first_name?: string; last_name?: string; default_avatar_id?: string };
export async function GET(request: Request) {
 const url = new URL(request.url), code = url.searchParams.get("code"), state = url.searchParams.get("state");
 const cookie = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(stateCookieName() + "="));
 const cookieState = cookie?.slice(stateCookieName().length + 1);
 const fail = () => { const response = NextResponse.redirect(new URL("/?auth=failed", url.origin)); response.cookies.delete(stateCookieName()); return response; };
 if (!code || !state || !cookieState || state !== decodeURIComponent(cookieState)) return fail();
 try {
  const config = getOAuthConfig();
  const body = new URLSearchParams({ grant_type: "authorization_code", code, client_id: config.clientId, client_secret: config.clientSecret, redirect_uri: config.redirectUri });
  const tokenRes = await fetch("https://oauth.yandex.ru/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body, cache: "no-store" });
  if (!tokenRes.ok) return fail();
  const token = await tokenRes.json() as TokenResponse; if (!token.access_token) return fail();
  const infoRes = await fetch("https://login.yandex.ru/info?format=json", { headers: { Authorization: "OAuth " + token.access_token }, cache: "no-store" });
  if (!infoRes.ok) return fail();
  const info = await infoRes.json() as YandexInfo; if (!info.id) return fail();
  const profile: YandexProfile = { id: String(info.id), login: info.login ?? "yandex-user", displayName: [info.first_name, info.last_name].filter(Boolean).join(" ") || info.login || "Игрок", avatarUrl: info.default_avatar_id ? "https://avatars.yandex.net/get-yapic/" + encodeURIComponent(info.default_avatar_id) + "/islands-200" : null };
  const response = NextResponse.redirect(new URL("/?auth=success", url.origin));
  response.cookies.set(sessionCookieName(), createSession(profile), { ...authCookieOptions, maxAge: 60 * 60 * 24 * 30 });
  response.cookies.delete(stateCookieName()); return response;
 } catch { return fail(); }
}
