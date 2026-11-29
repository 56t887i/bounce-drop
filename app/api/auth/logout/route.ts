import { NextResponse } from "next/server";
import { authCookieOptions, sessionCookieName } from "@/lib/yandex-auth";
export async function GET(request: Request) { const response = NextResponse.redirect(new URL("/", request.url)); response.cookies.set(sessionCookieName(), "", { ...authCookieOptions, maxAge: 0 }); return response; }
