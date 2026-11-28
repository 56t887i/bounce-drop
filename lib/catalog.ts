export type Rarity = "Consumer" | "Industrial" | "Mil-Spec" | "Restricted" | "Classified" | "Covert" | "Rare Special";

export type Skin = {
  id: string;
  name: string;
  rarity: Rarity;
  value: number;
  image?: string;
};

export const SKINS: Skin[] = [
  { id: "ak-redline", name: "AK-47 | Redline", rarity: "Classified", value: 1850 },
  { id: "awp-asiimov", name: "AWP | Asiimov", rarity: "Covert", value: 5200 },
  { id: "m4a4-howl", name: "M4A4 | Howl", rarity: "Rare Special", value: 48000 },
  { id: "awp-dragon-lore", name: "AWP | Dragon Lore", rarity: "Rare Special", value: 95000 },
  { id: "usp-kill-confirmed", name: "USP-S | Kill Confirmed", rarity: "Covert", value: 6900 },
  { id: "m4a1-printstream", name: "M4A1-S | Printstream", rarity: "Covert", value: 4300 },
  { id: "desert-eagle-printstream", name: "Desert Eagle | Printstream", rarity: "Covert", value: 2800 },
  { id: "ak-neon-rider", name: "AK-47 | Neon Rider", rarity: "Covert", value: 3600 },
  { id: "glock-fade", name: "Glock-18 | Fade", rarity: "Rare Special", value: 22000 },
  { id: "karambit-doppler", name: "★ Karambit | Doppler", rarity: "Rare Special", value: 38000 },
  { id: "awp-redline", name: "AWP | Redline", rarity: "Classified", value: 1200 },
  { id: "ak-asiimov", name: "AK-47 | Asiimov", rarity: "Covert", value: 4100 },
  { id: "m4a4-desolate", name: "M4A4 | Desolate Space", rarity: "Covert", value: 1700 },
  { id: "p250-see-ya", name: "P250 | See Ya Later", rarity: "Covert", value: 980 },
  { id: "usp-cortex", name: "USP-S | Cortex", rarity: "Classified", value: 620 },
  { id: "famas-mecha", name: "FAMAS | Mecha Industries", rarity: "Classified", value: 540 },
  { id: "mac10-neon", name: "MAC-10 | Neon Rider", rarity: "Classified", value: 450 },
  { id: "mp9-hot", name: "MP9 | Hot Rod", rarity: "Restricted", value: 260 },
  { id: "galil-candy", name: "Galil AR | Sugar Rush", rarity: "Classified", value: 780 },
  { id: "p90-asiimov", name: "P90 | Asiimov", rarity: "Classified", value: 350 }
];

export const CASES = [
  { id: "starter", name: "FIRST DROP", subtitle: "Первый шаг", price: 250, accent: "mint", drops: ["mp9-hot", "usp-cortex", "famas-mecha", "ak-redline", "awp-asiimov"] },
  { id: "neon", name: "NEON VISION", subtitle: "Сияй ярче", price: 650, accent: "violet", drops: ["p90-asiimov", "mac10-neon", "ak-neon-rider", "m4a1-printstream", "glock-fade"] },
  { id: "elite", name: "BLACK ELITE", subtitle: "Только лучшее", price: 1400, accent: "gold", drops: ["usp-kill-confirmed", "ak-asiimov", "m4a4-desolate", "m4a4-howl", "karambit-doppler"] },
  { id: "dragon", name: "DRAGON LORE", subtitle: "Легенда внутри", price: 3200, accent: "red", drops: ["awp-redline", "awp-asiimov", "awp-dragon-lore", "glock-fade", "m4a4-howl"] }
] as const;

export const RARITY_COLORS: Record<Rarity, string> = {
  Consumer: "#b0c3d9",
  Industrial: "#5e98d9",
  "Mil-Spec": "#4b69ff",
  Restricted: "#8847ff",
  Classified: "#d32ce6",
  Covert: "#eb4b4b",
  "Rare Special": "#e4ae39"
};

export function getSkin(id: string) {
  return SKINS.find((skin) => skin.id === id) ?? SKINS[0];
}
