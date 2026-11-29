import { readSession, sessionCookieName, type YandexProfile } from "@/lib/yandex-auth";

export function getSignedInUser(request: Request): YandexProfile | null {
  const cookie = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(sessionCookieName() + "="));
  const token = cookie?.slice(sessionCookieName().length + 1);
  try { return readSession(token ? decodeURIComponent(token) : undefined); } catch { return null; }
}

export function getDatabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\\/$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url, key } : null;
}

export async function databaseRequest(path: string, init: RequestInit = {}) {
  const config = getDatabaseConfig();
  if (!config) throw new Error("DATABASE_NOT_CONFIGURED");
  const response = await fetch(config.url + "/rest/v1/" + path, {
    ...init,
    headers: {
      apikey: config.key,
      Authorization: "Bearer " + config.key,
      "Content-Type": "application/json",
      ...(init.headers ?? {})
    },
    cache: "no-store"
  });
  if (!response.ok) {
    const details = await response.text().catch(() => "");
    throw new Error("DATABASE_REQUEST_FAILED: " + response.status + " " + details.slice(0, 300));
  }
  return response.status === 204 ? null : response.json();
}
