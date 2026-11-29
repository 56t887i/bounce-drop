import { randomInt } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { CASES, getSkin } from "@/lib/catalog";

const rarityOrder = ["Consumer", "Industrial", "Mil-Spec", "Restricted", "Classified", "Covert", "Rare Special"] as const;
const rarityWeights: Record<(typeof rarityOrder)[number], number> = {
  Consumer: 42, Industrial: 28, "Mil-Spec": 17, Restricted: 9,
  Classified: 3, Covert: 0.9, "Rare Special": 0.1
};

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
  const availableTiers = rarityOrder
    .map((rarity) => ({ rarity, weight: rarityWeights[rarity], items: pool.filter((skin) => skin.rarity === rarity) }))
    .filter((tier) => tier.items.length > 0);
  const selectedTier = weightedPick(availableTiers, availableTiers.map((tier) => tier.weight));
  const drop = selectedTier.items[randomInt(selectedTier.items.length)];

  return NextResponse.json({
    drop,
    caseId: selectedCase.id,
    rollId: randomInt(1_000_000_000, 2_147_483_647).toString(),
    virtualOnly: true
  });
}
