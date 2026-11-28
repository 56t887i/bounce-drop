import { NextResponse } from "next/server";
import { SKINS } from "@/lib/catalog";

export const revalidate = 3600;

type ExternalSkin = {
  name?: string;
  image?: string;
  rarity?: { name?: string };
};

export async function GET() {
  let remote: ExternalSkin[] = [];
  try {
    const response = await fetch("https://bymykel.github.io/CSGO-API/api/en/skins.json", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(7000)
    });
    if (response.ok) remote = await response.json();
  } catch {
    // The local catalogue remains usable when the external image catalogue is unavailable.
  }

  const byName = new Map(remote.map((item) => [item.name, item]));
  const items = SKINS.map((skin) => {
    const match = byName.get(skin.name);
    return { ...skin, image: match?.image ?? null };
  });

  return NextResponse.json({ items, source: remote.length ? "community-catalog" : "local-fallback" });
}
