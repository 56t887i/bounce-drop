import { NextResponse } from "next/server";
import { databaseRequest, getSignedInUser } from "@/lib/game-database";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const currentUser = getSignedInUser(request);
  try {
    const rows = await databaseRequest("game_saves?select=user_id,display_name,avatar_url,balance,updated_at&order=balance.desc,updated_at.asc&limit=50");
    const items = (Array.isArray(rows) ? rows : []).map((row: any) => ({
      isCurrentUser: currentUser?.id === row.user_id,
      displayName: row.display_name || "Игрок",
      avatarUrl: row.avatar_url || null,
      balance: row.balance,
      updatedAt: row.updated_at
    }));
    return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store, max-age=30" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "DATABASE_NOT_CONFIGURED" ? 503 : 502;
    return NextResponse.json({ error: status === 503 ? "Таблица лидеров появится после подключения облачной базы" : "Не удалось загрузить таблицу лидеров" }, { status });
  }
}
