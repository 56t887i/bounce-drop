import { NextResponse } from "next/server";
import { SKINS } from "@/lib/catalog";
import { databaseRequest, getSignedInUser } from "@/lib/game-database";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = getSignedInUser(request);
  if (!user) return NextResponse.json({ error: "Нужна авторизация через Яндекс" }, { status: 401 });
  try {
    const rows = await databaseRequest("game_saves?user_id=eq." + encodeURIComponent(user.id) + "&select=balance,inventory,history,farm_hits,farm_bonus,updated_at&limit=1");
    const row = Array.isArray(rows) ? rows[0] : null;
    return NextResponse.json({ save: row ? {
      balance: row.balance,
      inventory: row.inventory,
      history: row.history,
      farmHits: row.farm_hits,
      farmBonus: row.farm_bonus,
      updatedAt: row.updated_at
    } : null }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "DATABASE_NOT_CONFIGURED" ? 503 : 502;
    return NextResponse.json({ error: status === 503 ? "Облачная база ещё не подключена" : "Не удалось загрузить сохранение" }, { status });
  }
}

export async function PUT(request: Request) {
  const user = getSignedInUser(request);
  if (!user) return NextResponse.json({ error: "Нужна авторизация через Яндекс" }, { status: 401 });
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Некорректный JSON" }, { status: 400 }); }
  if (!Number.isSafeInteger(body?.balance) || body.balance < 0 || body.balance > 1_000_000_000 ||
      !Array.isArray(body.inventory) || body.inventory.length > 500 ||
      !Array.isArray(body.history) || body.history.length > 30 ||
      !Number.isSafeInteger(body.farmHits) || body.farmHits < 0 || body.farmHits > 1_000_000_000 ||
      typeof body.farmBonus !== "boolean") {
    return NextResponse.json({ error: "Некорректные данные сохранения" }, { status: 400 });
  }
  const inventory = [];
  for (const item of body.inventory) {
    const skin = SKINS.find((entry) => entry.id === item?.id);
    if (!skin || typeof item.uid !== "string" || item.uid.length > 100 || !Number.isFinite(item.obtainedAt)) {
      return NextResponse.json({ error: "В инвентаре найден некорректный предмет" }, { status: 400 });
    }
    inventory.push({ ...skin, uid: item.uid, obtainedAt: Math.floor(item.obtainedAt) });
  }
  const history = body.history.slice(0, 30).filter((entry: any) =>
    entry && typeof entry.id === "string" && typeof entry.label === "string" &&
    typeof entry.detail === "string" && Number.isFinite(entry.time)
  ).map((entry: any) => ({
    id: entry.id.slice(0, 100),
    label: entry.label.slice(0, 100),
    detail: entry.detail.slice(0, 180),
    time: Math.floor(entry.time),
    tone: ["mint", "violet", "red"].includes(entry.tone) ? entry.tone : "mint"
  }));
  const payload = {
    user_id: user.id,
    display_name: (user.displayName || user.login || "Игрок").slice(0, 60),
    avatar_url: user.avatarUrl,
    balance: body.balance,
    inventory,
    history,
    farm_hits: body.farmHits,
    farm_bonus: body.farmBonus,
    updated_at: new Date().toISOString()
  };
  try {
    await databaseRequest("game_saves?on_conflict=user_id", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(payload)
    });
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const status = message === "DATABASE_NOT_CONFIGURED" ? 503 : 502;
    return NextResponse.json({ error: status === 503 ? "Облачная база ещё не подключена" : "Не удалось сохранить прогресс" }, { status });
  }
}
