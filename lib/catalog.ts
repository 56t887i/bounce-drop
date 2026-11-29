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
  { id: "p90-asiimov", name: "P90 | Asiimov", rarity: "Classified", value: 350 },
  { id: "ak-bloodsport", name: "AK-47 | Bloodsport", rarity: "Covert", value: 9500 },
  { id: "ak-vulcan", name: "AK-47 | Vulcan", rarity: "Covert", value: 8000 },
  { id: "awp-hyper-beast", name: "AWP | Hyper Beast", rarity: "Covert", value: 3900 },
  { id: "awp-wildfire", name: "AWP | Wildfire", rarity: "Covert", value: 4200 },
  { id: "m4a4-emperor", name: "M4A4 | The Emperor", rarity: "Covert", value: 3500 },
  { id: "m4a1-golden-coil", name: "M4A1-S | Golden Coil", rarity: "Covert", value: 2200 },
  { id: "m4a1-hyper-beast", name: "M4A1-S | Hyper Beast", rarity: "Covert", value: 3500 },
  { id: "deagle-code-red", name: "Desert Eagle | Code Red", rarity: "Covert", value: 3500 },
  { id: "deagle-blaze", name: "Desert Eagle | Blaze", rarity: "Restricted", value: 3500 },
  { id: "usp-neo-noir", name: "USP-S | Neo-Noir", rarity: "Covert", value: 2200 },
  { id: "glock-water-elemental", name: "Glock-18 | Water Elemental", rarity: "Classified", value: 900 },
  { id: "p250-asiimov", name: "P250 | Asiimov", rarity: "Classified", value: 800 },
  { id: "five-seven-hyper-beast", name: "Five-SeveN | Hyper Beast", rarity: "Classified", value: 500 },
  { id: "mp7-bloodsport", name: "MP7 | Bloodsport", rarity: "Classified", value: 350 },
  { id: "ump-primal-saber", name: "UMP-45 | Primal Saber", rarity: "Classified", value: 500 },
  { id: "aug-chameleon", name: "AUG | Chameleon", rarity: "Covert", value: 1800 },
  { id: "sg-integrale", name: "SG 553 | Integrale", rarity: "Covert", value: 1500 },
  { id: "famas-afterimage", name: "FAMAS | Afterimage", rarity: "Classified", value: 500 },
  { id: "tec9-fuel-injector", name: "Tec-9 | Fuel Injector", rarity: "Classified", value: 450 },
  { id: "mac10-stalker", name: "MAC-10 | Stalker", rarity: "Covert", value: 1300 },
  { id: "p90-death-by-kitty", name: "P90 | Death by Kitty", rarity: "Covert", value: 2200 },
  { id: "nova-hyper-beast", name: "Nova | Hyper Beast", rarity: "Classified", value: 600 },
  { id: "ssg-dragonfire", name: "SSG 08 | Dragonfire", rarity: "Covert", value: 900 },
  { id: "butterfly-fade", name: "★ Butterfly Knife | Fade", rarity: "Rare Special", value: 160000 },
  { id: "m9-doppler", name: "★ M9 Bayonet | Doppler", rarity: "Rare Special", value: 85000 },
  { id: "bayonet-tiger-tooth", name: "★ Bayonet | Tiger Tooth", rarity: "Rare Special", value: 32000 },
  { id: "gloves-fade", name: "★ Specialist Gloves | Fade", rarity: "Rare Special", value: 45000 },
  { id: "sport-gloves-vice", name: "★ Sport Gloves | Vice", rarity: "Rare Special", value: 180000 },
  { id: "glock-gamma-doppler", name: "Glock-18 | Gamma Doppler", rarity: "Rare Special", value: 30000 },
  { id: "karambit-fade", name: "★ Karambit | Fade", rarity: "Rare Special", value: 110000 }
];

const skinIds = SKINS.map((skin) => skin.id);
const skinsBy = (predicate: (skin: Skin) => boolean) => SKINS.filter(predicate).map((skin) => skin.id);
const pistolIds = skinsBy((skin) => /glock|usp|desert-eagle|p250|five-seven|tec9/i.test(skin.id));
const rifleIds = skinsBy((skin) => /ak-|m4|famas|galil|aug|sg-|mac10|mp7|ump|p90|mp9|nova/i.test(skin.id));
const awpIds = skinsBy((skin) => /awp|ssg/i.test(skin.id));
const knifeIds = skinsBy((skin) => /knife|karambit|bayonet|gloves/i.test(skin.id));
const covertIds = skinsBy((skin) => skin.rarity === "Covert" || skin.rarity === "Rare Special");
const premiumIds = skinsBy((skin) => skin.value >= 3500);
const buildPool = (preferred: string[], offset = 0) => {
  const result = [...new Set(preferred)];
  for (let step = 0; result.length < 30 && step < skinIds.length * 2; step++) {
    const id = skinIds[(offset + step) % skinIds.length];
    if (!result.includes(id)) result.push(id);
  }
  return result.slice(0, 30);
};

export const CASES = [
  { id: "starter", name: "FIRST DROP", subtitle: "Первый шаг", price: 250, accent: "mint", category: "budget", drops: buildPool(skinIds.slice(0, 18), 0) },
  { id: "neon", name: "NEON VISION", subtitle: "Сияй ярче", price: 650, accent: "violet", category: "popular", drops: buildPool(skinIds.slice(8, 30), 8) },
  { id: "elite", name: "BLACK ELITE", subtitle: "Только лучшее", price: 1400, accent: "gold", category: "premium", drops: buildPool(covertIds, 15) },
  { id: "dragon", name: "DRAGON LORE", subtitle: "Легенда внутри", price: 3200, accent: "red", category: "premium", drops: buildPool(["awp-dragon-lore", ...premiumIds], 20) },
  { id: "pistols", name: "PISTOL CLUB", subtitle: "Точность решает", price: 450, accent: "violet", category: "budget", drops: buildPool(pistolIds, 4) },
  { id: "rifles", name: "RIFLE RUSH", subtitle: "Классика арсенала", price: 900, accent: "mint", category: "popular", drops: buildPool(rifleIds, 12) },
  { id: "awp", name: "ONE SHOT", subtitle: "Один выстрел", price: 1250, accent: "gold", category: "premium", drops: buildPool(awpIds, 18) },
  { id: "redline", name: "REDLINE", subtitle: "На пределе", price: 1800, accent: "red", category: "popular", drops: buildPool(["ak-redline", "awp-redline", "ak-bloodsport", "deagle-code-red", ...rifleIds], 6) },
  { id: "covert", name: "COVERT OPS", subtitle: "Только тайное", price: 2800, accent: "violet", category: "premium", drops: buildPool(covertIds, 22) },
  { id: "knives", name: "KNIFE DREAM", subtitle: "Охота за редкостью", price: 5200, accent: "gold", category: "knives", drops: buildPool(knifeIds, 27) },
  { id: "gold", name: "GOLD RUSH", subtitle: "Дорогие находки", price: 7500, accent: "gold", category: "premium", drops: buildPool(premiumIds, 31) },
  { id: "legend", name: "LEGENDARY", subtitle: "Вершина коллекции", price: 12000, accent: "red", category: "knives", drops: buildPool([...knifeIds, "m4a4-howl", "awp-dragon-lore"], 39) }
];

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
