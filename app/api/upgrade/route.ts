import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSkin, SKINS } from "@/lib/catalog";

export async function POST(request: NextRequest) {
  let body: { sourceId?: string; targetId?: string };
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }
  const source = SKINS.find((skin) => skin.id === body.sourceId);
  const target = SKINS.find((skin) => skin.id === body.targetId);
  if (!source || !target || target.value <= source.value) {
    return NextResponse.json({ error: "Некорректная цель апгрейда" }, { status: 400 });
  }
  const chance = Math.min(0.82, Math.max(0.08, source.value / target.value));
  const won = randomInt(1_000_000) < chance * 1_000_000;
  return NextResponse.json({ won, chance: Math.round(chance * 100), drop: won ? getSkin(target.id) : null, virtualOnly: true });
}
