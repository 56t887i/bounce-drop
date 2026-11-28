import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { CASES, getSkin } from "@/lib/catalog";

const weights = [42, 28, 17, 9, 3, 0.9, 0.1];

function weightedPick<T>(items: T[], chances: number[]) {
  const total = chances.reduce((sum, value) => sum + value, 0);
  let roll = randomInt(1_000_000) / 1_000_000 * total;
  for (let i = 0; i < items.length; i++) {
    roll -= chances[i] ?? 0;
    if (roll <= 0) return items[i];
  }
  return items[items.length - 1];
}

export async function POST(request: NextRequest) {
  let body: { caseId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  const selectedCase = CASES.find((item) => item.id === body.caseId);
  if (!selectedCase) return NextResponse.json({ error: "Кейс не найден" }, { status: 404 });

  const pool = selectedCase.drops.map((id) => getSkin(id));
  const drop = weightedPick(pool, pool.map((skin) => {
    const index = ["Consumer", "Industrial", "Mil-Spec", "Restricted", "Classified", "Covert", "Rare Special"].indexOf(skin.rarity);
    return weights[index] ?? 1;
  }));

  return NextResponse.json({
    drop,
    caseId: selectedCase.id,
    rollId: randomInt(1_000_000_000, 2_147_483_647).toString(),
    virtualOnly: true
  });
}
