import { NextResponse } from "next/server";
import { readSession, sessionCookieName } from "@/lib/yandex-auth";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
 const cookie = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(sessionCookieName() + "="));
 const token = cookie?.slice(sessionCookieName().length + 1);
 return NextResponse.json({ user: readSession(token ? decodeURIComponent(token) : undefined) }, { headers: { "Cache-Control": "no-store" } });
}
