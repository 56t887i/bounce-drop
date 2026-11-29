import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
export type YandexProfile = { id: string; login: string; displayName: string; avatarUrl: string | null };
const SESSION_COOKIE = "bd_session";
const STATE_COOKIE = "bd_oauth_state";
function required(name: string) { const value = process.env[name]; if (!value) throw new Error("Missing environment variable: " + name); return value; }
function sign(value: string) { return createHmac("sha256", required("AUTH_SECRET")).update(value).digest("base64url"); }
export function getOAuthConfig() { return { clientId: required("YANDEX_CLIENT_ID"), clientSecret: required("YANDEX_CLIENT_SECRET"), redirectUri: required("YANDEX_REDIRECT_URI") }; }
export function createOAuthState() { return randomBytes(32).toString("base64url"); }
export function stateCookieName() { return STATE_COOKIE; }
export function sessionCookieName() { return SESSION_COOKIE; }
export function createSession(profile: YandexProfile) { const payload = Buffer.from(JSON.stringify({ user: profile, exp: Date.now() + 30 * 24 * 60 * 60 * 1000 })).toString("base64url"); return payload + "." + sign(payload); }
export function readSession(token?: string): YandexProfile | null {
 if (!token) return null;
 const [payload, signature] = token.split(".");
 if (!payload || !signature) return null;
 const expected = sign(payload), a = Buffer.from(signature), b = Buffer.from(expected);
 if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
 try { const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")); if (!data.user?.id || !Number.isFinite(data.exp) || data.exp < Date.now()) return null; return data.user as YandexProfile; } catch { return null; }
}
export const authCookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
