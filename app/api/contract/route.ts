import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { SKINS } from "@/lib/catalog";

export async function POST(request: NextRequest) {
  let body: { itemIds?: string[] };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }
  if (!Array.isArray(body.itemIds) || body.itemIds.length < 3 || body.itemIds.length > 10) {
    return NextResponse.json({ error: "Для контракта нужно от 3 до 10 предметов" }, { status: 400 });
  }
  const selected = body.itemIds.map((id) => SKINS.find((skin) => skin.id === id));
  if (selected.some((skin) => !skin)) return NextResponse.json({ error: "Неизвестный предмет" }, { status: 400 });
  const total = selected.reduce((sum, skin) => sum + (skin?.value ?? 0), 0);
  const pool = SKINS.filter((skin) => skin.value > total * 0.55 && skin.value <= total * 1.65);
  const candidates = pool.length ? pool : SKINS;
  const drop = candidates[randomInt(candidates.length)];
  return NextResponse.json({ drop, totalValue: total, virtualOnly: true });
}
