"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity, ArrowDownUp, ArrowLeftRight, Box, Check, ChevronRight, CircleHelp,
  Coins, Crosshair, Crown, Download, Gift, History, Home, Menu, MousePointer2, Package,
  Pickaxe, Plus, RotateCw, Shield, Sparkles, Target, Ticket, Trophy, Upload, UserRound,
  Wallet, X, Zap
} from "lucide-react";
import { CASES, RARITY_COLORS, SKINS, type Skin } from "@/lib/catalog";

type Section = "cases" | "upgrade" | "contracts" | "farm" | "leaderboard" | "profile";
type LeaderboardEntry = { isCurrentUser: boolean; displayName: string; avatarUrl: string | null; balance: number; updatedAt: string };
type OwnedSkin = Skin & { uid: string; obtainedAt: number };
type LogEntry = { id: string; label: string; detail: string; time: number; tone: string };
type YandexUser = { id: string; login: string; displayName: string; avatarUrl: string | null };

const nav = [
  { id: "cases" as const, label: "Кейсы", icon: Box },
  { id: "upgrade" as const, label: "Апгрейд", icon: ArrowDownUp },
  { id: "contracts" as const, label: "Контракты", icon: ArrowLeftRight },
  { id: "farm" as const, label: "Фармилка", icon: Pickaxe },
  { id: "leaderboard" as const, label: "Топ игроков", icon: Trophy },
  { id: "profile" as const, label: "Профиль", icon: UserRound }
];

const fmt = (n: number) => new Intl.NumberFormat("ru-RU").format(Math.round(n));
const rarityName: Record<string, string> = {
  Consumer: "Ширпотреб", Industrial: "Промышленное", "Mil-Spec": "Армейское",
  Restricted: "Запрещённое", Classified: "Засекреченное", Covert: "Тайное",
  "Rare Special": "Особое"
};

export default function HomePage() {
  const [section, setSection] = useState<Section>("cases");
  const [balance, setBalance] = useState(5000);
  const [inventory, setInventory] = useState<OwnedSkin[]>([]);
  const [history, setHistory] = useState<LogEntry[]>([]);
  const [catalog, setCatalog] = useState<Skin[]>(SKINS);
  const [selectedCase, setSelectedCase] = useState<string>("starter");
  const [caseDetailOpen, setCaseDetailOpen] = useState(false);
  const [opening, setOpening] = useState(false);
  const [rouletteItems, setRouletteItems] = useState<Skin[]>([]);
  const [lastDrop, setLastDrop] = useState<Skin | null>(null);
  const [upgradeInput, setUpgradeInput] = useState<string | null>(null);
  const [upgradeTarget, setUpgradeTarget] = useState<Skin | null>(null);
  const [upgradeBusy, setUpgradeBusy] = useState(false);
  const [contractIds, setContractIds] = useState<string[]>([]);
  const [contractBusy, setContractBusy] = useState(false);
  const [farmHits, setFarmHits] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 52, y: 48 });
  const [farmBonus, setFarmBonus] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [yandexUser, setYandexUser] = useState<YandexUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [saveKey, setSaveKey] = useState("bounce-drop-save-v1:guest");
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardMessage, setLeaderboardMessage] = useState("Загружаем рейтинг...");

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        const data = response.ok ? await response.json() : { user: null };
        if (!active) return;
        const user = data.user as YandexUser | null;
        setYandexUser(user);
        const key = user ? "bounce-drop-save-v1:yandex:" + user.id : "bounce-drop-save-v1:guest";
        setSaveKey(key);
        let restoredFromCloud = false;
        if (user) {
          try {
            const cloudResponse = await fetch("/api/game/save", { cache: "no-store" });
            if (cloudResponse.ok) {
              const cloudData = await cloudResponse.json();
              if (cloudData.save) {
                const state = cloudData.save;
                setBalance(typeof state.balance === "number" ? state.balance : 5000);
                setInventory(Array.isArray(state.inventory) ? state.inventory : []);
                setHistory(Array.isArray(state.history) ? state.history : []);
                setFarmHits(typeof state.farmHits === "number" ? state.farmHits : 0);
                setFarmBonus(Boolean(state.farmBonus));
                localStorage.setItem(key, JSON.stringify({ version: 1, ...state }));
                restoredFromCloud = true;
              }
            }
          } catch { /* use the browser backup if cloud storage is not configured yet */ }
        }
        const saved = restoredFromCloud ? null : (localStorage.getItem(key) ?? (!user ? localStorage.getItem("bounce-drop-save-v1") : null));
        if (saved) {
          const state = JSON.parse(saved);
          setBalance(typeof state.balance === "number" ? state.balance : 5000);
          setInventory(Array.isArray(state.inventory) ? state.inventory : []);
          setHistory(Array.isArray(state.history) ? state.history : []);
          setFarmHits(typeof state.farmHits === "number" ? state.farmHits : 0);
          setFarmBonus(Boolean(state.farmBonus));
        }
      } catch { /* start with the demo profile if auth or local storage is unavailable */ }
      finally { if (active) setAuthReady(true); }
    }
    void initialize();
    fetch("/api/catalog").then((r) => r.json()).then((data) => {
      if (Array.isArray(data.items)) setCatalog(data.items);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    const save = { version: 1, balance, inventory, history, farmHits, farmBonus };
    try {
      localStorage.setItem(saveKey, JSON.stringify(save));
    } catch {
      // The game remains playable if browser storage is full or unavailable.
    }
    if (!yandexUser) return;
    const timer = window.setTimeout(() => {
      fetch("/api/game/save", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(save)
      }).catch(() => undefined);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [authReady, saveKey, yandexUser, balance, inventory, history, farmHits, farmBonus]);

  useEffect(() => {
    if (section !== "leaderboard") return;
    let active = true;
    setLeaderboardMessage("Загружаем рейтинг...");
    fetch("/api/leaderboard", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Рейтинг пока недоступен");
        if (!active) return;
        setLeaderboard(Array.isArray(data.items) ? data.items : []);
        setLeaderboardMessage(data.items?.length ? "" : "Пока нет игроков с сохранённым рейтингом. Войди через Яндекс и начни собирать коины.");
      })
      .catch((error) => { if (active) setLeaderboardMessage(error.message || "Не удалось загрузить рейтинг."); });
    return () => { active = false; };
  }, [section]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(""), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  const ownedValue = useMemo(() => inventory.reduce((sum, item) => sum + item.value, 0), [inventory]);
  const activeCase = CASES.find((item) => item.id === selectedCase) ?? CASES[0];
  const selectedSkin = inventory.find((item) => item.uid === upgradeInput);
  const contractItems = inventory.filter((item) => contractIds.includes(item.uid));
  const upgradeChance = selectedSkin && upgradeTarget ? Math.min(82, Math.max(8, Math.round(selectedSkin.value / upgradeTarget.value * 100))) : 0;

  function addLog(label: string, detail: string, tone = "mint") {
    setHistory((prev) => [{ id: crypto.randomUUID(), label, detail, time: Date.now(), tone }, ...prev].slice(0, 30));
  }

  function awardSkin(skin: Skin, source: string) {
    const enriched = { ...skin, image: skin.image ?? catalog.find((item) => item.id === skin.id)?.image };
    const owned = { ...enriched, uid: crypto.randomUUID(), obtainedAt: Date.now() };
    setInventory((prev) => [owned, ...prev]);
    addLog(source, skin.name, "violet");
    setLastDrop(enriched);
  }

  async function openCase() {
    if (opening || balance < activeCase.price) return;
    setBalance((v) => v - activeCase.price);
    setOpening(true);
    setLastDrop(null);
    try {
      const response = await fetch("/api/open", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseId: activeCase.id })
      });
      if (!response.ok) throw new Error("Не удалось открыть кейс");
      const data = await response.json();
      const fillers = Array.from({ length: 28 }, () => catalog[Math.floor(Math.random() * catalog.length)]);
      setRouletteItems([...fillers, data.drop, ...Array.from({ length: 8 }, () => catalog[Math.floor(Math.random() * catalog.length)])]);
      await new Promise((resolve) => window.setTimeout(resolve, 7200));
      awardSkin(data.drop, "Открытие кейса");
    } catch {
      setBalance((v) => v + activeCase.price);
      setToast("Ошибка открытия. Монеты возвращены.");
    } finally {
      setOpening(false);
    }
  }

  async function runUpgrade() {
    if (!selectedSkin || !upgradeTarget || upgradeBusy) return;
    const fee = 100;
    if (balance < fee) { setToast("Не хватает коинов для апгрейда"); return; }
    setBalance((v) => v - fee);
    setUpgradeBusy(true);
    try {
      const response = await fetch("/api/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId: selectedSkin.id, targetId: upgradeTarget.id })
      });
      if (!response.ok) throw new Error("Upgrade failed");
      const data = await response.json();
      await new Promise((resolve) => window.setTimeout(resolve, 3800));
      setInventory((prev) => prev.filter((item) => item.uid !== selectedSkin.uid));
      if (data.won) {
        awardSkin(data.drop, "Успешный апгрейд");
        setToast("Апгрейд успешен!");
      } else {
        addLog("Апгрейд не удался", selectedSkin.name, "red");
        setToast("Не повезло. Предмет сгорел.");
      }
      setUpgradeInput(null);
      setUpgradeTarget(null);
    } catch {
      setBalance((v) => v + fee);
      setToast("Ошибка апгрейда. Комиссия возвращена.");
    } finally {
      setUpgradeBusy(false);
    }
  }

  async function runContract() {
    if (contractBusy || contractItems.length < 3) { if (contractItems.length < 3) setToast("Выбери минимум 3 предмета"); return; }
    const submittedUids = contractItems.map((item) => item.uid);
    const submittedItems = contractItems.slice();
    setContractBusy(true);
    try {
      const response = await fetch("/api/contract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemIds: submittedItems.map((item) => item.id) })
      });
      if (!response.ok) throw new Error("Contract failed");
      const data = await response.json();
      const ids = new Set(submittedUids);
      setInventory((prev) => prev.filter((item) => !ids.has(item.uid)));
      setContractIds((prev) => prev.filter((id) => !ids.has(id)));
      awardSkin(data.drop, "Контракт");
      setToast("Контракт собран!");
    } catch {
      setToast("Не удалось собрать контракт. Предметы сохранены.");
    } finally {
      setContractBusy(false);
    }
  }

  function sellSkin(uid: string) {
    const item = inventory.find((entry) => entry.uid === uid);
    if (!item) return;
    const payout = Math.max(1, Math.floor(item.value));
    setInventory((prev) => prev.filter((entry) => entry.uid !== uid));
    setContractIds((prev) => prev.filter((id) => id !== uid));
    if (upgradeInput === uid) setUpgradeInput(null);
    setBalance((prev) => prev + payout);
    addLog("Продажа предмета", `${item.name} · +${fmt(payout)} коинов`);
    setToast(`Продано за ${fmt(payout)} коинов`);
  }

  function exportSave() {
    const backup = {
      app: "BOUNCE DROP",
      version: 1,
      exportedAt: new Date().toISOString(),
      balance,
      inventory,
      history,
      farmHits,
      farmBonus
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bounce-drop-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setToast("Резервная копия сохранена");
  }

  async function importSave(file?: File) {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || typeof data !== "object" || !Number.isFinite(data.balance) || data.balance < 0 || data.balance > 1_000_000_000) {
        throw new Error("Invalid backup");
      }
      if (!Array.isArray(data.inventory) || data.inventory.length > 500 || !Array.isArray(data.history)) {
        throw new Error("Invalid backup");
      }
      const restoredInventory: OwnedSkin[] = data.inventory.map((item: any) => {
        const base = SKINS.find((skin) => skin.id === item?.id);
        if (!base || typeof item.uid !== "string" || !Number.isFinite(item.obtainedAt)) throw new Error("Invalid item");
        return { ...base, image: typeof item.image === "string" ? item.image : catalog.find((skin) => skin.id === base.id)?.image, uid: item.uid, obtainedAt: item.obtainedAt };
      });
      const restoredHistory: LogEntry[] = data.history.slice(0, 30).filter((entry: any) =>
        entry && typeof entry.id === "string" && typeof entry.label === "string" &&
        typeof entry.detail === "string" && Number.isFinite(entry.time)
      ).map((entry: any) => ({
        id: entry.id.slice(0, 100),
        label: entry.label.slice(0, 100),
        detail: entry.detail.slice(0, 180),
        time: entry.time,
        tone: ["mint", "violet", "red"].includes(entry.tone) ? entry.tone : "mint"
      }));
      setBalance(Math.floor(data.balance));
      setInventory(restoredInventory);
      setHistory(restoredHistory);
      setFarmHits(Number.isFinite(data.farmHits) ? Math.max(0, Math.floor(data.farmHits)) : 0);
      setFarmBonus(Boolean(data.farmBonus));
      setContractIds([]);
      setUpgradeInput(null);
      setUpgradeTarget(null);
      setLastDrop(null);
      setToast("Резервная копия восстановлена");
    } catch {
      setToast("Не удалось прочитать копию. Выбери файл BOUNCE DROP.");
    }
  }

  function hitTarget() {
    setFarmHits((v) => v + 1);
    setBalance((v) => v + 1);
    setTargetPos({ x: 8 + Math.random() * 84, y: 10 + Math.random() * 78 });
  }

  function claimAdBonus() {
    if (farmBonus) return;
    setFarmBonus(true);
    setBalance((v) => v + 5000);
    addLog("Демо-бонус", "+5 000 коинов", "mint");
    setToast("Демо-бонус +5 000 коинов начислен");
  }

  function changeSection(next: Section) {
    setSection(next);
    setMobileMenu(false);
    setLastDrop(null);
  }

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <aside className={mobileMenu ? "sidebar sidebar-open" : "sidebar"}>
        <button className="brand" onClick={() => changeSection("cases")} aria-label="На главную">
          <span className="brand-mark"><span /></span>
          <span className="brand-type">BOUNCE<span>DROP</span><small>CASE SIMULATOR</small></span>
        </button>
        <div className="side-label">МЕНЮ</div>
        <nav className="side-nav">
          {nav.map((item) => {
            const Icon = item.icon;
            return <button key={item.id} className={section === item.id ? "nav-link active" : "nav-link"} onClick={() => changeSection(item.id)}>
              <Icon size={18} strokeWidth={1.8} /><span>{item.label}</span>{section === item.id && <i />}
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="online-indicator"><span />СИМУЛЯТОР АКТИВЕН</div>
          <div className="side-note"><Shield size={14} /> Только виртуальные предметы и коины</div>
          <div className="version">BOUNCE DROP <span>v0.1.0</span></div>
        </div>
      </aside>

      {mobileMenu && <button className="mobile-backdrop" onClick={() => setMobileMenu(false)} aria-label="Закрыть меню" />}
      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu-btn" onClick={() => setMobileMenu(true)} aria-label="Открыть меню"><Menu size={21} /></button>
          <div className="breadcrumb"><span>BOUNCE DROP</span><ChevronRight size={13} />{nav.find((n) => n.id === section)?.label}</div>
          <div className="topbar-right">
            <div className="balance-pill"><span className="coin-symbol">◈</span><strong>{fmt(balance)}</strong><small>COINS</small><button onClick={() => changeSection("farm")} aria-label="Получить коины"><Plus size={14} /></button></div>
            <button className={yandexUser ? "avatar avatar-user" : "avatar"} onClick={() => changeSection("profile")} title={yandexUser ? yandexUser.displayName : "Профиль"}>{yandexUser?.avatarUrl ? <img src={yandexUser.avatarUrl} alt="" /> : yandexUser ? yandexUser.displayName.slice(0, 1).toUpperCase() : "BD"}</button>
          </div>
        </header>

        <div className="page-content">
          {section === "cases" && <section className="view-section">
            <div className="hero-banner">
              <div className="hero-copy">
                <div className="eyebrow"><span className="eyebrow-dot" /> DROP SEASON 01 <span className="eyebrow-line" /></div>
                <h1>ТВОЙ СЛЕДУЮЩИЙ<br /><em>ЛУЧШИЙ ДРОП.</em></h1>
                <p>Открывай кейсы. Собирай редкие скины.<br />Проверь, что скрывается внутри.</p>
                <button className="primary-btn" onClick={() => document.getElementById("case-grid")?.scrollIntoView({ behavior: "smooth" })}>Выбрать кейс <ChevronRight size={16} /></button>
              </div>
              <div className="hero-art">
                <div className="hero-orbit orbit-a" /><div className="hero-orbit orbit-b" />
                <div className="hero-cube"><div className="cube-top" /><div className="cube-front">BD<span>01</span></div><div className="cube-side" /></div>
                <div className="hero-chip chip-one">RARE DROP</div><div className="hero-chip chip-two">01 / 04</div>
                <div className="hero-glow" />
              </div>
              <div className="hero-index">01 <span>/</span> 04</div>
            </div>
            {!caseDetailOpen ? <>
              <div className="section-heading" id="case-grid"><div><div className="eyebrow">КОЛЛЕКЦИЯ КЕЙСОВ</div><h2>Выбери свой дроп</h2></div><div className="section-meta"><span className="live-dot" /> 4 КЕЙСА ДОСТУПНО</div></div>
              <div className="case-grid">
                {CASES.map((item, index) => <motion.button whileHover={{ y: -7 }} whileTap={{ scale: .98 }} key={item.id} onClick={() => { setSelectedCase(item.id); setLastDrop(null); setCaseDetailOpen(true); }} className={selectedCase === item.id ? "case-card selected " + item.accent : "case-card " + item.accent}>
                  <div className="case-card-top"><span>CASE / 0{index + 1}</span><span className="case-status">AVAILABLE</span></div>
                  <div className="case-visual"><div className="case-aura" /><div className="case-box"><div className="case-box-lid" /><div className="case-box-face"><b>BD</b><small>DROP SERIES</small></div><div className="case-box-side" /></div><div className="case-spark spark-a">✦</div><div className="case-spark spark-b">✧</div></div>
                  <div className="case-card-info"><div><h3>{item.name}</h3><p>{item.subtitle}</p></div><div className="case-price"><span>◈</span>{fmt(item.price)}</div></div>
                  <div className="case-card-bottom"><span>СОДЕРЖИМОЕ КЕЙСА</span><ChevronRight size={15} /></div>
                </motion.button>)}
              </div>
            </> : <div className="case-detail-heading">
              <button className="case-back-btn" onClick={() => { setCaseDetailOpen(false); setLastDrop(null); }}><ChevronRight size={15} /> ВСЕ КЕЙСЫ</button>
              <div><span className="eyebrow">СЕРИЙНЫЙ КЕЙС</span><h2>«{activeCase.name}»</h2><p>{activeCase.subtitle} · {activeCase.drops.length} ПРЕДМЕТОВ ВНУТРИ</p></div>
            </div>}
            {caseDetailOpen && <div className="opening-panel">
              <div className="opening-title"><div><span className="eyebrow">ГОТОВ К ОТКРЫТИЮ</span><h2>{activeCase.name}</h2></div><div className="opening-price"><span>◈</span>{fmt(activeCase.price)} <small>COINS</small></div></div>
              <div className={opening ? "drop-stage is-opening" : "drop-stage"}>
                <div className="drop-stage-grid" />
                <AnimatePresence mode="wait">
                  {opening ? <motion.div key="rolling" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .96 }} className="roulette-wrap"><div className="roulette-pointer" /><div className="roulette-viewport"><motion.div className="roulette-track" initial={{ x: 0 }} animate={{ x: -(28 * 124 + 58) }} transition={{ duration: 7.2, ease: [0.04, 0.72, 0.08, 1] }}>{rouletteItems.map((skin, index) => <div className="roulette-card" key={`${skin.id}-${index}`} style={{ "--rarity": RARITY_COLORS[skin.rarity] } as React.CSSProperties}><SkinArtwork skin={skin} /><span>{skin.name}</span></div>)}</motion.div></div><div className="roulette-caption"><span className="live-dot" /> РУЛЕТКА ОСТАНАВЛИВАЕТСЯ...</div></motion.div>
                  : lastDrop ? <motion.div key="result" initial={{ opacity: 0, scale: .7, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} className="drop-result" style={{ "--rarity": RARITY_COLORS[lastDrop.rarity] } as React.CSSProperties}>
                    <div className="result-glow" /><div className="result-label">ТВОЙ ДРОП <Sparkles size={14} /></div>
                    <SkinArtwork skin={lastDrop} large />
                    <strong>{lastDrop.name}</strong><span>{rarityName[lastDrop.rarity]}</span><b>◈ {fmt(lastDrop.value)} COINS</b>
                  </motion.div>
                  : <div className="stage-idle case-idle-preview"><div className="case-preview-orbit"><div className="case-preview-ring" /><div className="case-preview-core"><div className="case-box"><div className="case-box-lid" /><div className="case-box-face"><b>BD</b><small>{activeCase.name}</small></div><div className="case-box-side" /></div></div></div><span>ТВОЙ ДРОП ЖДЁТ ТЕБЯ</span><small>Нажми кнопку, чтобы запустить рулетку</small></div>}
                </AnimatePresence>
              </div>
              <div className="case-contents">
                <div className="case-contents-title"><span>СОДЕРЖИМОЕ КЕЙСА</span><small>{activeCase.drops.length} ПРЕДМЕТОВ · ВИРТУАЛЬНЫЕ ЦЕНЫ</small></div>
                <div className="case-contents-grid">{activeCase.drops.map((id) => { const skin = catalog.find((item) => item.id === id) ?? SKINS.find((item) => item.id === id)!; return <div className="case-content-item" key={id} style={{ "--rarity": RARITY_COLORS[skin.rarity] } as React.CSSProperties}><SkinArtwork skin={skin} /><span>{skin.name}</span><b>◈ {fmt(skin.value)}</b></div>; })}</div>
              </div>
              <div className="opening-actions"><div className="opening-hint"><Shield size={14} /> Результат выбирается сервером</div><button className="primary-btn open-btn" disabled={opening || balance < activeCase.price} onClick={openCase}>{opening ? <><RotateCw className="spin" size={16} /> Открываем...</> : <>Открыть кейс <ChevronRight size={16} /></>}</button></div>
            </div>}
          </section>}

          {section === "upgrade" && <section className="view-section">
            <PageTitle eyebrow="РИСКНИ И ПОДНИМИ СТАВКИ" title="Апгрейд" text="Прокачай свой инвентарь. Один предмет — одна попытка." />
            <div className="upgrade-layout">
              <div className="upgrade-select-panel">
                <div className="panel-title"><span>01 / ТВОЙ ПРЕДМЕТ</span><b>{inventory.length} ПРЕДМЕТОВ</b></div>
                <div className="skin-picker">{inventory.length ? inventory.map((item) => <button key={item.uid} className={upgradeInput === item.uid ? "skin-pick active" : "skin-pick"} onClick={() => setUpgradeInput(item.uid)}><SkinArtwork skin={item} /><span>{item.name}</span><b>◈ {fmt(item.value)}</b></button>) : <EmptyState text="Инвентарь пока пуст" />}</div>
              </div>
              <div className={upgradeBusy ? "upgrade-center upgrade-running" : "upgrade-center"}><div className="upgrade-wheel" style={{ background: `conic-gradient(var(--mint) 0deg ${upgradeChance * 3.6}deg, rgba(255,255,255,.055) ${upgradeChance * 3.6}deg 360deg)` }}><div className="wheel-inner"><Crosshair size={30} /><span>{upgradeChance}%</span><small>ШАНС</small></div></div><ArrowDownUp size={23} className="upgrade-arrow" /><div className="upgrade-fee">КОМИССИЯ <b>◈ 100</b></div><button className="primary-btn upgrade-btn" disabled={!selectedSkin || !upgradeTarget || upgradeBusy} onClick={runUpgrade}>{upgradeBusy ? "ПРОВЕРКА..." : "ПРОКАЧАТЬ"}</button></div>
              <div className="upgrade-select-panel target-panel"><div className="panel-title"><span>02 / ЦЕЛЬ</span><b>ВЫБЕРИ ПРЕДМЕТ</b></div><div className="skin-picker">{catalog.filter((skin) => skin.value >= (selectedSkin?.value ?? 0) * 1.15).slice(0, 14).map((item) => <button key={item.id} className={upgradeTarget?.id === item.id ? "skin-pick active" : "skin-pick"} onClick={() => setUpgradeTarget(item)}><SkinArtwork skin={item} /><span>{item.name}</span><b>◈ {fmt(item.value)}</b></button>)}</div></div>
            </div>
          </section>}

          {section === "contracts" && <section className="view-section">
            <PageTitle eyebrow="ОБЪЕДИНИ СВОИ ПРЕДМЕТЫ" title="Контракты" text="Собери минимум три скина и получи один новый предмет." />
            <div className="contract-layout">
              <div className="contract-board"><div className="contract-board-head"><span>СЛОТЫ КОНТРАКТА</span><b>{contractItems.length} / 10</b></div><div className="contract-slots">{Array.from({ length: 10 }).map((_, i) => <button key={i} className={contractItems[i] ? "contract-slot filled" : "contract-slot"} onClick={() => contractItems[i] && setContractIds((ids) => ids.filter((id) => id !== contractItems[i].uid))}>{contractItems[i] ? <><SkinArtwork skin={contractItems[i]} /><span>{contractItems[i].name}</span><X size={13} /></> : <Plus size={20} />}</button>)}</div><div className="contract-summary"><div><small>ОБЩАЯ ЦЕННОСТЬ</small><b>◈ {fmt(contractItems.reduce((s, i) => s + i.value, 0))}</b></div><div><small>МИНИМУМ</small><b>3 ПРЕДМЕТА</b></div></div><button className="primary-btn contract-btn" disabled={contractItems.length < 3 || contractBusy} onClick={runContract}>{contractBusy ? <><RotateCw className="spin" size={16} /> СОБИРАЕМ...</> : <><Sparkles size={16} /> СОЗДАТЬ КОНТРАКТ</>}</button></div>
              <div className="contract-inventory"><div className="panel-title"><span>ТВОЙ ИНВЕНТАРЬ</span><b>{inventory.length} ITEMS</b></div>{inventory.length ? <div className="contract-pick-grid">{inventory.map((item) => <button key={item.uid} className={contractIds.includes(item.uid) ? "contract-pick active" : "contract-pick"} onClick={() => setContractIds((ids) => ids.includes(item.uid) ? ids.filter((id) => id !== item.uid) : ids.length < 10 ? [...ids, item.uid] : ids)}><SkinArtwork skin={item} /><span>{item.name}</span><b>◈ {fmt(item.value)}</b>{contractIds.includes(item.uid) && <i><Check size={12} /></i>}</button>)}</div> : <EmptyState text="Сначала открой несколько кейсов" />}</div>
            </div>
          </section>}

          {section === "farm" && <section className="view-section">
            <PageTitle eyebrow="СОБИРАЙ КОИНЫ" title="Фармилка" text="Небольшие активности для пополнения виртуального баланса." />
            <div className="farm-grid">
              <div className="farm-card clicker-card"><div className="farm-card-head"><div><span className="eyebrow">МИНИ-ИГРА / 01</span><h3>Поймай коин</h3></div><div className="farm-reward">+1 <small>COIN</small></div></div><p>Нажимай на появляющуюся цель и собирай коины. Каждое попадание — плюс один.</p><div className="click-arena"><div className="arena-lines" /><motion.button key={farmHits} className="click-target" style={{ left: targetPos.x + "%", top: targetPos.y + "%" }} initial={{ scale: 0, rotate: -60 }} animate={{ scale: 1, rotate: 0 }} whileTap={{ scale: .78 }} onClick={hitTarget}><span>◈</span></motion.button><div className="arena-counter"><Target size={14} /> {farmHits} ПОПАДАНИЙ</div></div><div className="farm-card-foot"><span>ЗАРАБОТАНО В ИГРЕ</span><b>◈ {fmt(farmHits)}</b></div></div>
              <div className="farm-card ad-card"><div className="ad-icon"><Gift size={27} /></div><span className="eyebrow">БОНУС / 02</span><h3>Бонус за рекламу</h3><p>Демо-награда за просмотр рекламы. В этой версии реальный рекламный показ не подключён.</p><div className="ad-reward">+5 000 <small>COINS</small></div><button className="primary-btn" onClick={claimAdBonus} disabled={farmBonus}>{farmBonus ? <><Check size={16} /> БОНУС ПОЛУЧЕН</> : <>Забрать демо-бонус <ChevronRight size={16} /></>}</button><small className="demo-label">DEMO REWARD · NO AD PLAYED</small></div>
            </div>
          </section>}

          {section === "leaderboard" && <section className="view-section">
            <PageTitle eyebrow="BOUNCE DROP COMMUNITY" title="Топ игроков" text="Рейтинг игроков по количеству виртуальных коинов на балансе." />
            <div className="leaderboard-panel">
              <div className="leaderboard-head"><span>МЕСТО</span><span>ИГРОК</span><span>БАЛАНС</span></div>
              {leaderboard.length ? leaderboard.map((entry, index) => <div className={entry.isCurrentUser ? "leaderboard-row current-player" : "leaderboard-row"} key={entry.displayName + "-" + index}>
                <div className={"leaderboard-place place-" + (index + 1)}>{index === 0 ? <Crown size={17} /> : String(index + 1).padStart(2, "0")}</div>
                <div className="leaderboard-player">{entry.avatarUrl ? <img src={entry.avatarUrl} alt="" /> : <span className="leaderboard-avatar-fallback">{entry.displayName.slice(0, 1).toUpperCase()}</span>}<div><b>{entry.displayName}</b><small>{entry.isCurrentUser ? "ЭТО ТЫ" : "BOUNCE DROP PLAYER"}</small></div></div>
                <div className="leaderboard-balance">◈ {fmt(entry.balance)}</div>
              </div>) : <div className="leaderboard-empty"><Trophy size={28} /><b>{leaderboardMessage}</b></div>}
              <div className="leaderboard-foot">В РЕЙТИНГ ПОПАДАЮТ ТОЛЬКО АВТОРИЗОВАННЫЕ ИГРОКИ · ОБНОВЛЕНИЕ ПОСЛЕ СОХРАНЕНИЯ</div>
            </div>
            {!yandexUser && <div className="leaderboard-login-note"><span>Хочешь попасть в таблицу?</span><button className="save-tool yandex-login" onClick={() => { window.location.href = "/api/auth/yandex"; }}>Войти через Яндекс</button></div>}
          </section>}

          {section === "profile" && <section className="view-section">
            <PageTitle eyebrow="ТВОЯ КОЛЛЕКЦИЯ" title="Профиль" text="Статистика, предметы и последние действия." />
            <div className="profile-hero"><div className="profile-avatar">{yandexUser?.avatarUrl ? <img src={yandexUser.avatarUrl} alt="" /> : yandexUser ? yandexUser.displayName.slice(0, 1).toUpperCase() : "BD"}</div><div className="profile-user"><span className="eyebrow">{yandexUser ? "YANDEX ID / " + yandexUser.id : "ГОСТЕВОЙ ПРОФИЛЬ"}</span><h2>{yandexUser?.displayName ?? "Drop Hunter"}</h2><p>{yandexUser ? "Аккаунт Яндекса подключён" : "Гостевой режим · прогресс в этом браузере"}</p></div><div className="profile-rank"><Crown size={17} /><span>ROOKIE</span><small>УРОВЕНЬ 01</small></div><div className="profile-save-tools">{yandexUser ? <button className="save-tool" onClick={() => { window.location.href = "/api/auth/logout"; }}>ВЫЙТИ</button> : <button className="save-tool yandex-login" onClick={() => { window.location.href = "/api/auth/yandex"; }}>Войти через Яндекс</button>}<button className="save-tool" onClick={exportSave}><Download size={14} /> ЭКСПОРТ</button><label className="save-tool"><Upload size={14} /> ИМПОРТ<input type="file" accept="application/json,.json" onChange={(event) => { void importSave(event.target.files?.[0]); event.currentTarget.value = ""; }} /></label></div></div><p className="save-note">{yandexUser ? "Профиль привязан к Яндекс ID. Сохранение синхронизируется через серверную базу после её настройки." : "Гостевой прогресс хранится в этом браузере. Войди через Яндекс, чтобы включить облачное сохранение и попасть в таблицу лидеров."}</p>
            <div className="stats-grid"><Stat icon={<Wallet />} label="Баланс" value={fmt(balance)} suffix="COINS" /><Stat icon={<Package />} label="Предметов" value={String(inventory.length)} /><Stat icon={<Trophy />} label="Стоимость коллекции" value={fmt(ownedValue)} suffix="COINS" /><Stat icon={<Activity />} label="Попаданий в фарме" value={fmt(farmHits)} /></div>
            <div className="profile-columns"><div className="profile-box"><div className="panel-title"><span>МОЙ ИНВЕНТАРЬ</span><b>{inventory.length} ITEMS</b></div>{inventory.length ? <div className="inventory-grid">{inventory.map((item) => <div key={item.uid} className="inventory-item"><SkinArtwork skin={item} /><span>{item.name}</span><small>{rarityName[item.rarity]}</small><b>◈ {fmt(item.value)}</b><button className="inventory-sell" onClick={() => sellSkin(item.uid)}>ПРОДАТЬ · +{fmt(item.value)}</button></div>)}</div> : <EmptyState text="Здесь появятся твои первые дропы" />}</div><div className="profile-box history-box"><div className="panel-title"><span>ИСТОРИЯ</span><History size={15} /></div>{history.length ? history.slice(0, 9).map((entry) => <div className="history-row" key={entry.id}><span className={"history-icon " + entry.tone}><Activity size={14} /></span><div><b>{entry.label}</b><small>{entry.detail}</small></div><time>{new Date(entry.time).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</time></div>) : <EmptyState text="История пока пуста" />}</div></div>
          </section>}
          <footer className="page-footer"><span>© 2026 BOUNCE DROP</span><span>НЕЗАВИСИМЫЙ ФАН-СИМУЛЯТОР · НЕ СВЯЗАН С VALVE</span><span>ВИРТУАЛЬНАЯ ЭКОНОМИКА</span></footer>
        </div>
      </section>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}><Sparkles size={15} />{toast}</motion.div>}</AnimatePresence>
    </main>
  );
}

function SkinArtwork({ skin, large = false }: { skin: Skin; large?: boolean }) {
  return <div className={large ? "skin-art skin-art-large" : "skin-art"} style={{ "--rarity": RARITY_COLORS[skin.rarity] } as React.CSSProperties}>
    {skin.image ? <img src={skin.image} alt={skin.name} loading="lazy" /> : <div className="skin-placeholder"><Crosshair size={large ? 34 : 24} /><span>CS2</span></div>}
  </div>;
}

function PageTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return <div className="page-title"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="empty-state"><Package size={23} /><span>{text}</span></div>;
}

function Stat({ icon, label, value, suffix }: { icon: React.ReactNode; label: string; value: string; suffix?: string }) {
  return <div className="stat-card"><div className="stat-icon">{icon}</div><span>{label}</span><b>{value}</b>{suffix && <small>{suffix}</small>}</div>;
}
