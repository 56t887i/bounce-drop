import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSkin, SKINS } from "@/lib/catalog";

export async function POST(request: NextRequest) {
  let body: { sourceIds?: string[]; targetId?: string; boost?: number };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const sourceIds = Array.isArray(body.sourceIds) ? body.sourceIds.slice(0, 6) : [];
  const sources = sourceIds.map((id) => SKINS.find((skin) => skin.id === id)).filter((skin): skin is (typeof SKINS)[number] => Boolean(skin));
  const target = SKINS.find((skin) => skin.id === body.targetId);
  const boost = Number.isFinite(body.boost) ? Math.max(0, Math.min(1_000_000, Math.floor(body.boost!))) : 0;
  if (!sources.length || sources.length !== sourceIds.length || !target) {
    return NextResponse.json({ error: "Выбери исходные предметы и цель" }, { status: 400 });
  }

  const sourceValue = sources.reduce((sum, skin) => sum + skin.value, 0) + boost;
  if (target.value <= sourceValue) return NextResponse.json({ error: "Целевой предмет должен быть дороже выбранных предметов и доплаты" }, { status: 400 });
  const chance = Math.min(0.95, Math.max(0.005, sourceValue / target.value));
  const won = randomInt(1_000_000) < chance * 1_000_000;
  return NextResponse.json({
    won,
    chance: Number((chance * 100).toFixed(2)),
    drop: won ? getSkin(target.id) : null,
    virtualOnly: true
  });
}
