import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ChefHat, UtensilsCrossed, Plus, X, Check, Flame,
  Trash2, Pencil, ChevronRight, Loader2,
  Settings, Image as ImageIcon, RotateCcw
} from "lucide-react";
import { storage } from "./lib/storage";

/* ---------------------------------------------------------------
   Structural CSS (colors come from CSS variables, set at runtime
   from the chosen theme so the palette is fully swappable)
----------------------------------------------------------------*/
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Noto+Serif+TC:wght@600;700;900&display=swap');

  .cm-root { font-family:'Inter',sans-serif; }
  .cm-display { font-family:'Fraunces',serif; }
  .cm-display-cjk { font-family:'Noto Serif TC',serif; font-weight:900; }
  .cm-mono { font-family:'JetBrains Mono',monospace; }

  .cm-board { background:
      radial-gradient(ellipse at 20% 0%, rgba(255,255,255,0.35), transparent 60%),
      var(--paper); background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27260%27%20height%3D%27260%27%20viewBox%3D%270%200%20260%20260%27%3E%0A%3Cg%20fill%3D%27rgba%2833%2C28%2C24%2C0.1%29%27%20stroke%3D%27rgba%2833%2C28%2C24%2C0.13%29%27%20stroke-width%3D%272%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%0A%3Cpath%20d%3D%27M40%20200%20C40%20185%2053%20175%2068%20175%20C83%20175%2096%20185%2096%20200%20C96%20213%2083%20221%2068%20221%20C53%20221%2040%20213%2040%20200%20Z%27%2F%3E%0A%3Cpath%20d%3D%27M68%20175%20C64%20170%2072%20165%2068%20159%27%20fill%3D%27none%27%20stroke-width%3D%272.4%27%2F%3E%0A%3Cpath%20d%3D%27M53%20191%20Q68%20183%2083%20191%27%20fill%3D%27none%27%20stroke-width%3D%271.8%27%20opacity%3D%270.85%27%2F%3E%0A%3Cpath%20d%3D%27M180%2055%20C180%2043%20191%2035%20203%2035%20C215%2035%20226%2043%20226%2055%20C226%2065%20215%2072%20203%2072%20C191%2072%20180%2065%20180%2055%20Z%27%20opacity%3D%270.85%27%2F%3E%0A%3Cpath%20d%3D%27M203%2035%20C200%2031%20206%2027%20203%2022%27%20fill%3D%27none%27%20stroke-width%3D%272%27%20opacity%3D%270.85%27%2F%3E%0A%3Cpath%20d%3D%27M191%2048%20Q203%2042%20215%2048%27%20fill%3D%27none%27%20stroke-width%3D%271.5%27%20opacity%3D%270.7%27%2F%3E%0A%3Cg%20stroke-width%3D%274.5%27%3E%0A%3Cline%20x1%3D%27150%27%20y1%3D%27140%27%20x2%3D%27178%27%20y2%3D%27196%27%2F%3E%0A%3Cline%20x1%3D%27163%27%20y1%3D%27134%27%20x2%3D%27191%27%20y2%3D%27190%27%2F%3E%0A%3C%2Fg%3E%0A%3Ccircle%20cx%3D%27150%27%20cy%3D%27140%27%20r%3D%272.6%27%20fill%3D%27rgba%2833%2C28%2C24%2C0.15%29%27%20stroke%3D%27none%27%2F%3E%0A%3Ccircle%20cx%3D%27163%27%20cy%3D%27134%27%20r%3D%272.6%27%20fill%3D%27rgba%2833%2C28%2C24%2C0.15%29%27%20stroke%3D%27none%27%2F%3E%0A%3C%2Fg%3E%0A%3C%2Fsvg%3E"); background-repeat: repeat; background-size: 260px 260px; color:var(--ink); }
  .cm-chip { border:1px solid rgba(33,28,24,0.16); color:var(--ink-soft); }
  .cm-chip.active { background:var(--mustard); color:var(--ink); border-color:var(--mustard); font-weight:600; }
  .cm-card { background:#FFFFFF; border:1px solid var(--paper-line); }
  .cm-card:active { transform:scale(0.98); }
  .cm-slot { background:rgba(33,28,24,0.035); border:1px solid rgba(33,28,24,0.08); }
  .cm-slot:active { transform:scale(0.98); }

  .cm-paper { background:var(--paper); background-image: url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%27%20width%3D%27260%27%20height%3D%27260%27%20viewBox%3D%270%200%20260%20260%27%3E%0A%3Cg%20fill%3D%27rgba%2833%2C28%2C24%2C0.1%29%27%20stroke%3D%27rgba%2833%2C28%2C24%2C0.13%29%27%20stroke-width%3D%272%27%20stroke-linecap%3D%27round%27%20stroke-linejoin%3D%27round%27%3E%0A%3Cpath%20d%3D%27M40%20200%20C40%20185%2053%20175%2068%20175%20C83%20175%2096%20185%2096%20200%20C96%20213%2083%20221%2068%20221%20C53%20221%2040%20213%2040%20200%20Z%27%2F%3E%0A%3Cpath%20d%3D%27M68%20175%20C64%20170%2072%20165%2068%20159%27%20fill%3D%27none%27%20stroke-width%3D%272.4%27%2F%3E%0A%3Cpath%20d%3D%27M53%20191%20Q68%20183%2083%20191%27%20fill%3D%27none%27%20stroke-width%3D%271.8%27%20opacity%3D%270.85%27%2F%3E%0A%3Cpath%20d%3D%27M180%2055%20C180%2043%20191%2035%20203%2035%20C215%2035%20226%2043%20226%2055%20C226%2065%20215%2072%20203%2072%20C191%2072%20180%2065%20180%2055%20Z%27%20opacity%3D%270.85%27%2F%3E%0A%3Cpath%20d%3D%27M203%2035%20C200%2031%20206%2027%20203%2022%27%20fill%3D%27none%27%20stroke-width%3D%272%27%20opacity%3D%270.85%27%2F%3E%0A%3Cpath%20d%3D%27M191%2048%20Q203%2042%20215%2048%27%20fill%3D%27none%27%20stroke-width%3D%271.5%27%20opacity%3D%270.7%27%2F%3E%0A%3Cg%20stroke-width%3D%274.5%27%3E%0A%3Cline%20x1%3D%27150%27%20y1%3D%27140%27%20x2%3D%27178%27%20y2%3D%27196%27%2F%3E%0A%3Cline%20x1%3D%27163%27%20y1%3D%27134%27%20x2%3D%27191%27%20y2%3D%27190%27%2F%3E%0A%3C%2Fg%3E%0A%3Ccircle%20cx%3D%27150%27%20cy%3D%27140%27%20r%3D%272.6%27%20fill%3D%27rgba%2833%2C28%2C24%2C0.15%29%27%20stroke%3D%27none%27%2F%3E%0A%3Ccircle%20cx%3D%27163%27%20cy%3D%27134%27%20r%3D%272.6%27%20fill%3D%27rgba%2833%2C28%2C24%2C0.15%29%27%20stroke%3D%27none%27%2F%3E%0A%3C%2Fg%3E%0A%3C%2Fsvg%3E"); background-repeat: repeat; background-size: 260px 260px; color:var(--ink); }
  .cm-ticket { background:#fff; border:1px solid var(--paper-line); }
  .cm-ticket-notch { background:
      radial-gradient(circle at 0 50%, var(--paper) 6px, transparent 6.5px) left / 16px 16px repeat-y,
      radial-gradient(circle at 100% 50%, var(--paper) 6px, transparent 6.5px) right / 16px 16px repeat-y;
  }

  .cm-recipe-card { background:#FFFFFF; border:1px solid var(--paper-line); box-shadow: 0 1px 3px rgba(33,28,24,0.06); border-radius: 22px; }
  .cm-recipe-card:active { transform:scale(0.98); }
  .cm-icon-chip { width:28px; height:28px; border-radius:50%; background:rgba(255,255,255,0.92); backdrop-filter:blur(2px); display:flex; align-items:center; justify-content:center; box-shadow:0 1px 3px rgba(33,28,24,0.18); }
  .cm-scrollbar::-webkit-scrollbar { height:6px; width:6px; }
  .cm-scrollbar::-webkit-scrollbar-thumb { background:rgba(33,28,24,0.18); border-radius:99px; }

  .cm-btn-mustard { background:var(--mustard); color:var(--ink); }
  .cm-btn-mustard:active { transform:scale(0.97); }
  .cm-btn-paprika { background:var(--paprika); color:#fff; }

  .cm-swatch { width:100%; aspect-ratio:1; border-radius:14px; position:relative; overflow:hidden; }
  .cm-swatch.selected { outline:2px solid currentColor; outline-offset:2px; }

  input[type="color"] { -webkit-appearance:none; appearance:none; border:none; padding:0; background:none; }
  input[type="color"]::-webkit-color-swatch-wrapper { padding:0; }
  input[type="color"]::-webkit-color-swatch { border-radius:10px; border:1px solid rgba(0,0,0,0.15); }

  @keyframes cm-fade { from { opacity:0; transform:translateY(6px);} to {opacity:1; transform:translateY(0);} }
  .cm-fade-in { animation:cm-fade 0.25s ease-out; }
`;

/* ---------------------------------------------------------------
   Themes
----------------------------------------------------------------*/
const THEMES = [
  { id: "amber", name: "Chalkboard Amber",
    ink:"#211C18", chalk:"#F3EEE2", chalkDim:"#C9C0AF", mustard:"#D6A419", paprika:"#C1440E",
    sage:"#8A9A6B", slate:"#332C26", paper:"#F7E7AE", paperLine:"#E9D080", inkSoft:"#5B5148" },
  { id: "terracotta", name: "Madrid Terracotta",
    ink:"#241A15", chalk:"#F5EAE0", chalkDim:"#D2B8A8", mustard:"#E08D3C", paprika:"#B03A2E",
    sage:"#9C8465", slate:"#3B2A22", paper:"#FBF1E6", paperLine:"#E9D6C4", inkSoft:"#6B5347" },
  { id: "sage", name: "Sage Garden",
    ink:"#1C2019", chalk:"#EDEEE3", chalkDim:"#B7BFA9", mustard:"#8FA05E", paprika:"#5B6E43",
    sage:"#C9A66B", slate:"#2A2E24", paper:"#F5F5EC", paperLine:"#DCE0CD", inkSoft:"#585F4C" },
  { id: "rose", name: "Rosé",
    ink:"#221A1E", chalk:"#F5E9EC", chalkDim:"#CDB0B8", mustard:"#C97B8B", paprika:"#8E4A5C",
    sage:"#B7A08F", slate:"#332830", paper:"#FAF1F2", paperLine:"#E9D3D8", inkSoft:"#63505A" },
];
const DEFAULT_THEME = { ...THEMES[0], presetId: "amber" };

function themeVars(t) {
  return {
    "--ink": t.ink, "--chalk": t.chalk, "--chalk-dim": t.chalkDim, "--mustard": t.mustard,
    "--paprika": t.paprika, "--sage": t.sage, "--slate": t.slate, "--paper": t.paper,
    "--paper-line": t.paperLine, "--ink-soft": t.inkSoft,
  };
}

/* ---------------------------------------------------------------
   Seed data
----------------------------------------------------------------*/
const DEFAULT_RECIPES = [
  { id: "r1", name: "Steamed Fish, Ginger & Scallion", photo: null, course: "Main", cuisine: "Cantonese", protein: "Fish", spice: 0 },
  { id: "r2", name: "Congee, Century Egg & Pork", photo: null, course: "Entree", cuisine: "Cantonese", protein: "Pork", spice: 0 },
  { id: "r3", name: "Garlic Stir-Fried Bok Choy", photo: null, course: "Entree", cuisine: "Cantonese", protein: "Veg", spice: 0 },
  { id: "r4", name: "Char Siu Chicken Thighs", photo: null, course: "Main", cuisine: "Cantonese", protein: "Chicken", spice: 1 },
  { id: "r5", name: "Tomato & Egg Stir-Fry", photo: null, course: "Entree", cuisine: "Chinese comfort", protein: "Egg", spice: 0 },
  { id: "r6", name: "Grilled Salmon, Lemon & Herbs", photo: null, course: "Main", cuisine: "Light / Whole-food", protein: "Fish", spice: 0 },
  { id: "r7", name: "Spanish Tortilla", photo: null, course: "Entree", cuisine: "Spanish", protein: "Egg", spice: 0 },
  { id: "r8", name: "Gambas al Ajillo", photo: null, course: "Entree", cuisine: "Spanish", protein: "Prawn", spice: 2 },
  { id: "r9", name: "Turmeric Chicken & Veg Bowl", photo: null, course: "Main", cuisine: "Macro-friendly", protein: "Chicken", spice: 1 },
  { id: "r10", name: "Beef & Broccoli", photo: null, course: "Main", cuisine: "Cantonese", protein: "Beef", spice: 0 },
  { id: "r11", name: "Roasted Cauliflower, Turmeric & Lemon", photo: null, course: "Entree", cuisine: "Light / Whole-food", protein: "Veg", spice: 0 },
  { id: "r12", name: "Sesame Garlic Green Beans", photo: null, course: "Entree", cuisine: "Chinese comfort", protein: "Veg", spice: 0 },
];

const DAYS = [
  { key: "mon", label: "Monday" }, { key: "tue", label: "Tuesday" }, { key: "wed", label: "Wednesday" },
  { key: "thu", label: "Thursday" }, { key: "fri", label: "Friday" },
];
const SLOTS = [
  { key: "entree", label: "Dish 1", course: "Entree" },
  { key: "main", label: "Dish 2", course: "Main" },
];
const COURSES = ["Entree", "Main"];
function courseLabel(course) { return course === "Entree" ? "Dish 1" : course === "Main" ? "Dish 2" : course; }
const SPICE_LABEL = ["No spice", "Mild", "Medium", "Hot"];

/* ---------------------------------------------------------------
   Helpers
----------------------------------------------------------------*/
function mondayOf(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}
function weekKey(date) { return date.toISOString().slice(0, 10); }
function fmtRange(monday) {
  const end = new Date(monday);
  end.setDate(end.getDate() + 4); // Fri
  const opts = { month: "short", day: "numeric" };
  return `${monday.toLocaleDateString("en-AU", opts)} – ${end.toLocaleDateString("en-AU", opts)}`;
}
function emptyPlan() {
  const p = {};
  DAYS.forEach((d) => { p[d.key] = { entree: null, main: null, note: "" }; });
  return p;
}
function fileToCompressedDataUrl(file, maxDim = 640, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not read image"));
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxDim) { height = Math.round(height * (maxDim / width)); width = maxDim; }
        else if (height > maxDim) { width = Math.round(width * (maxDim / height)); height = maxDim; }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function SteamerBasket({ size = 20, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      {/* lid */}
      <path d="M9 15 C9 9 14 6 20 6 C26 6 31 9 31 15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="20" cy="6" r="1.4" fill="currentColor" />
      {/* basket weave body */}
      <rect x="7" y="15" width="26" height="12" rx="2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M7 19 H33 M7 23 H33" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <path d="M13 15 V27 M20 15 V27 M27 15 V27" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      {/* base */}
      <path d="M9 27 L11 32 H29 L31 27" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      {/* steam */}
      <path d="M15 4 C13.5 2.2 13.5 1 15 -0.2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" transform="translate(0,2)" />
      <path d="M25 4 C26.5 2.2 26.5 1 25 -0.2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.6" transform="translate(0,2)" />
    </svg>
  );
}

function DishIcon({ recipe, size = 40 }) {
  return recipe.photo ? (
    <img src={recipe.photo} alt="" className="rounded-2xl object-cover shrink-0" style={{ width: size, height: size }} />
  ) : (
    <span className="rounded-2xl flex items-center justify-center shrink-0" style={{ width: size, height: size, background: "rgba(33,28,24,0.06)" }}>
      <SteamerBasket size={size * 0.5} className="text-[var(--ink-soft)]" />
    </span>
  );
}

export default function CasaMenu() {
  const [mode, setMode] = useState("kevin");
  const [viviTab, setIdaTab] = useState("ticket");
  const [weekOffset, setWeekOffset] = useState(0);

  const [recipes, setRecipes] = useState([]);
  const [recipesLoaded, setRecipesLoaded] = useState(false);

  const [plans, setPlans] = useState({});
  const [planLoaded, setPlanLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);

  const [picker, setPicker] = useState(null); // { day, slot } | null

  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState(null);

  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [themeLoaded, setThemeLoaded] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);
  const themeHydrated = useRef(false);

  const monday = mondayOf(new Date(Date.now() + weekOffset * 7 * 86400000));
  const wKey = weekKey(monday);
  const plan = plans[wKey] || emptyPlan();

  useEffect(() => {
    (async () => {
      try {
        const res = await storage.get("recipes");
        if (res && res.value) setRecipes(JSON.parse(res.value));
        else { setRecipes(DEFAULT_RECIPES); await storage.set("recipes", JSON.stringify(DEFAULT_RECIPES)); }
      } catch (e) {
        setRecipes(DEFAULT_RECIPES);
        try { await storage.set("recipes", JSON.stringify(DEFAULT_RECIPES)); } catch (_) {}
      } finally { setRecipesLoaded(true); }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await storage.get("theme-settings");
        if (res && res.value) setTheme(JSON.parse(res.value));
      } catch (e) {} finally { setThemeLoaded(true); themeHydrated.current = true; }
    })();
  }, []);
  useEffect(() => {
    if (!themeHydrated.current) return;
    (async () => { try { await storage.set("theme-settings", JSON.stringify(theme)); } catch (e) { console.error(e); } })();
  }, [theme]);

  const loadPlan = useCallback(async (key) => {
    try {
      const res = await storage.get(`week-plan:${key}`);
      if (res && res.value) {
        const parsed = JSON.parse(res.value);
        setPlans((prev) => ({ ...prev, [key]: parsed.days }));
        setSavedAt(parsed.updatedAt || null);
      } else { setPlans((prev) => ({ ...prev, [key]: emptyPlan() })); setSavedAt(null); }
    } catch (e) { setPlans((prev) => ({ ...prev, [key]: emptyPlan() })); setSavedAt(null); }
    finally { setPlanLoaded(true); }
  }, []);
  useEffect(() => { setPlanLoaded(false); loadPlan(wKey); }, [wKey, loadPlan]);

  async function persistPlan(nextDays) {
    setSaving(true);
    const payload = { days: nextDays, updatedAt: new Date().toISOString() };
    try {
      await storage.set(`week-plan:${wKey}`, JSON.stringify(payload));
      setPlans((prev) => ({ ...prev, [wKey]: nextDays }));
      setSavedAt(payload.updatedAt);
    } catch (e) { console.error("Save failed", e); }
    finally { setSaving(false); }
  }

  function chooseDish(dayKey, slotKey, recipeId) {
    persistPlan({ ...plan, [dayKey]: { ...plan[dayKey], [slotKey]: recipeId } });
    setPicker(null);
  }
  function clearSlot(dayKey, slotKey) { persistPlan({ ...plan, [dayKey]: { ...plan[dayKey], [slotKey]: null } }); }
  function setNote(dayKey, note) { setPlans((prev) => ({ ...prev, [wKey]: { ...plan, [dayKey]: { ...plan[dayKey], note } } })); }
  function commitNote() { persistPlan(plan); }

  async function saveRecipe(recipe) {
    let next;
    if (recipe.id) next = recipes.map((r) => (r.id === recipe.id ? recipe : r));
    else next = [...recipes, { ...recipe, id: "r" + Date.now() }];
    setRecipes(next);
    try { await storage.set("recipes", JSON.stringify(next)); } catch (e) { console.error(e); }
    setShowRecipeModal(false); setEditingRecipe(null);
  }
  async function deleteRecipe(id) {
    const next = recipes.filter((r) => r.id !== id);
    setRecipes(next);
    try { await storage.set("recipes", JSON.stringify(next)); } catch (e) { console.error(e); }
  }

  const recipeById = (id) => recipes.find((r) => r.id === id);
  const totalSlots = DAYS.length * SLOTS.length;
  const filledSlots = DAYS.reduce((sum, d) => sum + SLOTS.filter((s) => plan[d.key]?.[s.key]).length, 0);

  if (!recipesLoaded || !themeLoaded) {
    return (
      <div className="cm-root cm-board min-h-screen flex items-center justify-center" style={themeVars(DEFAULT_THEME)}>
        <style>{CSS}</style>
        <div className="flex flex-col items-center gap-3 text-[var(--ink-soft)]">
          <Loader2 className="animate-spin" size={28} />
          <p className="cm-mono text-sm">setting the table…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cm-root min-h-screen max-w-md mx-auto" style={themeVars(theme)}>
      <style>{CSS}</style>
      {mode === "kevin" ? (
        <GaryView
          monday={monday} weekOffset={weekOffset} setWeekOffset={setWeekOffset}
          plan={plan} planLoaded={planLoaded} recipeById={recipeById}
          filledSlots={filledSlots} totalSlots={totalSlots}
          setPicker={setPicker} clearSlot={clearSlot} setNote={setNote} commitNote={commitNote}
          saving={saving} savedAt={savedAt}
          switchMode={() => setMode("vivi")} openTheme={() => setShowThemeModal(true)}
        />
      ) : (
        <IdaView
          viviTab={viviTab} setIdaTab={setIdaTab} monday={monday} weekOffset={weekOffset} setWeekOffset={setWeekOffset}
          plan={plan} planLoaded={planLoaded} recipeById={recipeById} recipes={recipes} savedAt={savedAt}
          switchMode={() => setMode("kevin")} openTheme={() => setShowThemeModal(true)}
          openNewRecipe={() => { setEditingRecipe(null); setShowRecipeModal(true); }}
          openEditRecipe={(r) => { setEditingRecipe(r); setShowRecipeModal(true); }}
          deleteRecipe={deleteRecipe}
        />
      )}

      {picker && (
        <DishPicker
          dayLabel={DAYS.find((d) => d.key === picker.day).label}
          slot={SLOTS.find((s) => s.key === picker.slot)}
          recipes={recipes}
          onPick={(id) => chooseDish(picker.day, picker.slot, id)}
          onClose={() => setPicker(null)}
        />
      )}
      {showRecipeModal && (
        <RecipeForm recipe={editingRecipe} onSave={saveRecipe} onClose={() => { setShowRecipeModal(false); setEditingRecipe(null); }} />
      )}
      {showThemeModal && <ThemeModal theme={theme} setTheme={setTheme} onClose={() => setShowThemeModal(false)} />}
    </div>
  );
}

/* =================================================================
   KEVIN'S VIEW
==================================================================*/
function GaryView({ monday, weekOffset, setWeekOffset, plan, planLoaded, recipeById, filledSlots, totalSlots, setPicker, clearSlot, setNote, commitNote, saving, savedAt, switchMode, openTheme }) {
  return (
    <div className="cm-board min-h-screen pb-24">
      <div className="px-5 pt-9 pb-6">
        <div className="flex items-center gap-1.5 mb-2">
          <SteamerBasket size={14} className="text-[var(--mustard)]" />
          <p className="cm-mono text-[11px] tracking-[0.25em] uppercase text-[var(--mustard)]">開飯喇</p>
        </div>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="cm-display-cjk leading-none tracking-tight" style={{ color: "var(--mustard)", fontSize: "clamp(32px, 10vw, 56px)", whiteSpace: "nowrap" }}>Ida 廚房</h1>
            <p className="text-sm italic text-[var(--ink-soft)] mt-2" style={{ fontFamily: "'Fraunces', serif" }}>Gary's table — order the week's dinners</p>
          </div>
          <div className="flex gap-2 mt-1">
            <button onClick={openTheme} className="cm-chip rounded-full p-2" aria-label="Customize theme"><Settings size={18} /></button>
            <button onClick={switchMode} className="cm-chip rounded-full p-2" aria-label="Switch to Ida's kitchen"><ChefHat size={18} /></button>
          </div>
        </div>
      </div>

      <div className="px-5 flex gap-2 mb-1">
        {[0, 1].map((off) => (
          <button key={off} onClick={() => setWeekOffset(off)} className={`cm-chip flex-1 rounded-full py-2 text-sm ${weekOffset === off ? "active" : ""}`}>
            {off === 0 ? "This week" : "Next week"}
          </button>
        ))}
      </div>
      <p className="px-5 text-xs text-[var(--ink-soft)] cm-mono mb-4">{fmtRange(monday)} · Mon–Fri</p>

      <div className="px-5 flex items-center justify-between mb-2">
        <p className="cm-mono text-xs text-[var(--ink-soft)]">{filledSlots} / {totalSlots} ordered</p>
        {saving && <p className="cm-mono text-xs text-[var(--mustard)] flex items-center gap-1"><Loader2 size={12} className="animate-spin"/> saving</p>}
      </div>

      {!planLoaded ? (
        <div className="px-5 py-10 flex justify-center text-[var(--ink-soft)]"><Loader2 className="animate-spin" size={22}/></div>
      ) : (
        <div className="px-5 flex flex-col gap-4">
          {DAYS.map((d) => {
            const entry = plan[d.key] || { entree: null, main: null, note: "" };
            return (
              <div key={d.key} className="cm-card cm-fade-in rounded-[26px] p-5">
                <p className="cm-mono text-[11px] uppercase tracking-[0.2em] text-[var(--mustard)] mb-3.5">{d.label}</p>
                <div className="flex flex-col gap-2.5">
                  {SLOTS.map((s) => {
                    const recipe = entry[s.key] ? recipeById(entry[s.key]) : null;
                    return (
                      <div key={s.key} className="cm-slot rounded-2xl p-3 flex items-center gap-3">
                        {recipe ? (
                          <>
                            <DishIcon recipe={recipe} size={52} />
                            <button onClick={() => setPicker({ day: d.key, slot: s.key })} className="flex-1 text-left">
                              <p className="text-[10px] cm-mono text-[var(--ink-soft)] uppercase tracking-wider">{s.label}</p>
                              <p className="cm-display text-[16px] leading-tight mt-0.5">{recipe.name}</p>
                            </button>
                            <button onClick={() => clearSlot(d.key, s.key)} className="text-[var(--ink-soft)] p-1" aria-label="Clear"><X size={14} /></button>
                          </>
                        ) : (
                          <button onClick={() => setPicker({ day: d.key, slot: s.key })} className="w-full flex items-center gap-3 text-[var(--ink-soft)]">
                            <span className="rounded-2xl border border-dashed border-[rgba(33,28,24,0.2)] flex items-center justify-center shrink-0" style={{ width: 52, height: 52 }}><Plus size={17}/></span>
                            <span className="text-sm">Choose {s.label.toLowerCase()}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
                <input value={entry.note} onChange={(e) => setNote(d.key, e.target.value)} onBlur={commitNote}
                  placeholder="Add a note for Ida (optional)"
                  className="cm-mono w-full bg-transparent border-t border-[rgba(33,28,24,0.12)] mt-4 pt-3 text-xs text-[var(--ink)] placeholder-[var(--ink-soft)] outline-none" />
              </div>
            );
          })}
        </div>
      )}

      <div className="px-5 mt-6">
        <p className="cm-mono text-[11px] text-[var(--ink-soft)] text-center">
          {savedAt ? `Order saved · ${new Date(savedAt).toLocaleString("en-AU", { weekday: "short", hour: "2-digit", minute: "2-digit" })}` : "Choose dishes — they save automatically"}
        </p>
      </div>
    </div>
  );
}

/* =================================================================
   DISH PICKER — filtered to the slot's course (Entree / Main / Vegetable)
==================================================================*/
function DishPicker({ dayLabel, slot, recipes, onPick, onClose }) {
  const [cuisineFilter, setCuisineFilter] = useState("All");
  const courseRecipes = recipes.filter((r) => (r.course || "Main") === slot.course);
  const cuisines = ["All", ...Array.from(new Set(courseRecipes.map((r) => r.cuisine)))];
  const filtered = cuisineFilter === "All" ? courseRecipes : courseRecipes.filter((r) => r.cuisine === cuisineFilter);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="cm-board relative w-full max-w-md rounded-t-3xl max-h-[85vh] flex flex-col cm-fade-in">
        <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-[rgba(33,28,24,0.12)]">
          <div>
            <p className="cm-mono text-xs text-[var(--mustard)] uppercase tracking-widest">{dayLabel} · {slot.label}</p>
            <h2 className="cm-display text-xl">Choose {slot.label}</h2>
          </div>
          <button onClick={onClose} className="cm-chip rounded-full p-2"><X size={16} /></button>
        </div>
        <div className="px-5 py-3 flex gap-2 overflow-x-auto cm-scrollbar">
          {cuisines.map((c) => (
            <button key={c} onClick={() => setCuisineFilter(c)} className={`cm-chip rounded-full px-3 py-1.5 text-xs whitespace-nowrap ${cuisineFilter === c ? "active" : ""}`}>{c}</button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-8 cm-scrollbar">
          <div className="flex flex-col gap-2.5">
            {filtered.map((r) => (
              <button key={r.id} onClick={() => onPick(r.id)} className="cm-card rounded-[20px] p-3 flex items-center gap-3.5 text-left">
                <DishIcon recipe={r} size={60} />
                <div className="flex-1">
                  <p className="cm-display text-[17px] leading-tight">{r.name}</p>
                  <div className="flex items-center gap-2 mt-1.5 text-[11px] text-[var(--ink-soft)]">
                    <span>{r.cuisine}</span>
                    {r.spice > 0 && <span className="flex items-center gap-0.5"><Flame size={11}/>{SPICE_LABEL[r.spice]}</span>}
                  </div>
                </div>
              </button>
            ))}
            {filtered.length === 0 && <p className="text-sm text-[var(--ink-soft)] py-6 text-center">No dishes tagged {slot.label} yet — add one from 美女廚房.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =================================================================
   VIVI'S VIEW
==================================================================*/
function IdaView({ viviTab, setIdaTab, monday, weekOffset, setWeekOffset, plan, planLoaded, recipeById, recipes, savedAt, switchMode, openTheme, openNewRecipe, openEditRecipe, deleteRecipe }) {
  return (
    <div className="cm-paper min-h-screen pb-24">
      <div className="px-5 pt-9 pb-6 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <SteamerBasket size={14} className="text-[var(--paprika)]" />
            <p className="cm-mono text-[11px] tracking-[0.25em] uppercase text-[var(--paprika)]">阿媽出馬</p>
          </div>
          <h1 className="cm-display-cjk leading-none tracking-tight" style={{ color: "var(--paprika)", fontSize: "clamp(32px, 10vw, 56px)", whiteSpace: "nowrap" }}>Ida 廚房</h1>
        </div>
        <div className="flex gap-2 mt-1">
          <button onClick={openTheme} className="rounded-full p-2 border border-[var(--paper-line)] text-[var(--ink)]" aria-label="Customize theme"><Settings size={18} /></button>
          <button onClick={switchMode} className="rounded-full p-2 border border-[var(--paper-line)] text-[var(--ink)]" aria-label="Switch to Gary's table"><UtensilsCrossed size={18} /></button>
        </div>
      </div>

      <div className="px-5 flex gap-2 mb-6">
        <button onClick={() => setIdaTab("ticket")} className={`flex-1 rounded-full py-2.5 text-sm border ${viviTab === "ticket" ? "cm-btn-paprika border-transparent" : "border-[var(--paper-line)] text-[var(--ink-soft)]"}`}>This week's ticket</button>
        <button onClick={() => setIdaTab("book")} className={`flex-1 rounded-full py-2.5 text-sm border ${viviTab === "book" ? "cm-btn-paprika border-transparent" : "border-[var(--paper-line)] text-[var(--ink-soft)]"}`}>Recipe book</button>
      </div>

      {viviTab === "ticket" ? (
        <div className="px-5">
          <div className="flex gap-2 mb-3">
            {[0, 1].map((off) => (
              <button key={off} onClick={() => setWeekOffset(off)} className={`flex-1 rounded-full py-1.5 text-xs border ${weekOffset === off ? "border-[var(--ink)] text-[var(--ink)] font-semibold" : "border-[var(--paper-line)] text-[var(--ink-soft)]"}`}>
                {off === 0 ? "This week" : "Next week"}
              </button>
            ))}
          </div>
          <p className="cm-mono text-xs text-[var(--ink-soft)] mb-4">{fmtRange(monday)} · Mon–Fri</p>

          {!planLoaded ? (
            <div className="py-10 flex justify-center text-[var(--ink-soft)]"><Loader2 className="animate-spin" size={22}/></div>
          ) : (
            <div className="cm-ticket cm-ticket-notch rounded-md px-5 pt-6 pb-8 shadow-sm cm-fade-in">
              <p className="cm-mono text-center text-xs text-[var(--ink-soft)] mb-1">★ 本週菜單 ★</p>
              <p className="cm-mono text-center text-[11px] text-[var(--ink-soft)] mb-4">{fmtRange(monday)}</p>
              {DAYS.map((d) => {
                const entry = plan[d.key];
                return (
                  <div key={d.key} className="mb-3 pb-3 border-b border-dashed border-[var(--paper-line)] last:border-0">
                    <p className="cm-mono text-xs text-[var(--ink)] font-bold mb-1.5">{d.label.toUpperCase()}</p>
                    {SLOTS.map((s) => {
                      const r = entry?.[s.key] ? recipeById(entry[s.key]) : null;
                      return (
                        <div key={s.key} className="cm-mono text-[13px] flex items-start gap-2 py-0.5">
                          <span className="text-[var(--ink-soft)] w-16 shrink-0 uppercase text-[10px] pt-0.5">{s.label}</span>
                          {r ? <span className="flex-1 text-[var(--ink)]">{r.name}</span> : <span className="flex-1 text-[var(--ink-soft)] italic">— not ordered —</span>}
                        </div>
                      );
                    })}
                    {entry?.note && <p className="cm-mono text-[11px] text-[var(--ink-soft)] mt-1 pl-16">note: {entry.note}</p>}
                  </div>
                );
              })}
              <p className="cm-mono text-center text-[10px] text-[var(--ink-soft)] mt-3">
                {savedAt ? `fired ${new Date(savedAt).toLocaleString("en-AU",{weekday:"short",hour:"2-digit",minute:"2-digit"})}` : "no order yet"}
              </p>
            </div>
          )}

        </div>
      ) : (
        <div className="px-5">
          <button onClick={openNewRecipe} className="w-full mb-6 flex items-center justify-center gap-2 rounded-xl py-3.5 cm-btn-mustard text-sm font-semibold"><Plus size={16}/> Add a recipe</button>
          {COURSES.map((course) => {
            const group = recipes.filter((r) => (r.course || "Main") === course);
            return (
              <div key={course} className="mb-8 last:mb-0">
                <p className="cm-display text-xl text-[var(--ink)] mb-3 tracking-tight">{courseLabel(course)}</p>
                {group.length === 0 && <p className="text-xs text-[var(--ink-soft)] mb-2">No dishes in this course yet.</p>}
                <div className="grid grid-cols-2 gap-3">
                  {group.map((r) => (
                    <div key={r.id} className="cm-recipe-card overflow-hidden">
                      <div className="relative aspect-[4/3]">
                        {r.photo ? (
                          <img src={r.photo} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center" style={{ background: "rgba(33,28,24,0.05)" }}>
                            <SteamerBasket size={30} className="text-[var(--ink-soft)]" />
                          </div>
                        )}
                        <div className="absolute top-1.5 right-1.5 flex gap-1">
                          <button onClick={() => openEditRecipe(r)} className="cm-icon-chip"><Pencil size={13}/></button>
                          <button onClick={() => deleteRecipe(r.id)} className="cm-icon-chip text-[var(--paprika)]"><Trash2 size={13}/></button>
                        </div>
                      </div>
                      <div className="px-3 pt-2.5 pb-3.5">
                        <p className="cm-display text-[15px] leading-snug text-[var(--ink)]">{r.name}</p>
                        <p className="text-[11px] italic text-[var(--ink-soft)] mt-1" style={{ fontFamily: "'Fraunces', serif" }}>{r.cuisine}{r.spice > 0 ? ` · ${SPICE_LABEL[r.spice]}` : ""}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =================================================================
   RECIPE FORM
==================================================================*/
function RecipeForm({ recipe, onSave, onClose }) {
  const [name, setName] = useState(recipe?.name || "");
  const [photo, setPhoto] = useState(recipe?.photo || null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [course, setCourse] = useState(recipe?.course || "Main");
  const [cuisine, setCuisine] = useState(recipe?.cuisine || "");
  const [protein, setProtein] = useState(recipe?.protein || "");
  const [spice, setSpice] = useState(recipe?.spice ?? 0);
  const fileInputRef = useRef(null);

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    try { setPhoto(await fileToCompressedDataUrl(file)); }
    catch (err) { console.error("Photo upload failed", err); }
    finally { setPhotoBusy(false); e.target.value = ""; }
  }

  function handleSave() {
    if (!name.trim()) return;
    onSave({
      id: recipe?.id || null,
      name: name.trim(), photo: photo || null, course,
      cuisine: cuisine.trim() || "Other", protein: protein.trim() || "—",
      spice: Number(spice),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="cm-paper relative w-full max-w-md rounded-t-3xl max-h-[90vh] overflow-y-auto cm-scrollbar cm-fade-in">
        <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-[var(--paper-line)] sticky top-0 cm-paper">
          <h2 className="cm-display text-xl text-[var(--ink)]">{recipe ? "Edit dish" : "New dish"}</h2>
          <button onClick={onClose} className="p-2 text-[var(--ink-soft)]"><X size={18}/></button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-4">
          <div>
            <label className="text-xs cm-mono text-[var(--ink-soft)]">Photo</label>
            <div className="mt-1 flex items-center gap-3">
              <div className="w-20 h-20 rounded-2xl border border-[var(--paper-line)] overflow-hidden flex items-center justify-center bg-white shrink-0">
                {photoBusy ? <Loader2 className="animate-spin text-[var(--ink-soft)]" size={20}/> :
                  photo ? <img src={photo} alt="" className="w-full h-full object-cover" /> :
                  <ImageIcon className="text-[var(--ink-soft)]" size={22} />}
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => fileInputRef.current?.click()} className="text-xs px-3 py-1.5 rounded-full border border-[var(--paper-line)] text-[var(--ink)]">{photo ? "Replace photo" : "Upload photo"}</button>
                {photo && <button onClick={() => setPhoto(null)} className="text-xs px-3 py-1.5 rounded-full text-[var(--paprika)]">Remove photo</button>}
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
              </div>
            </div>
          </div>

          <div>
            <label className="text-xs cm-mono text-[var(--ink-soft)]">Course</label>
            <div className="flex gap-1 mt-1">
              {COURSES.map((c) => (
                <button key={c} onClick={() => setCourse(c)} className={`flex-1 rounded-xl py-1.5 text-xs border ${course === c ? "cm-btn-paprika border-transparent" : "border-[var(--paper-line)] text-[var(--ink-soft)]"}`}>{courseLabel(c)}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs cm-mono text-[var(--ink-soft)]">Dish name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Braised Pork Belly" className="w-full border border-[var(--paper-line)] rounded-xl py-1.5 px-3 mt-1 text-sm" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs cm-mono text-[var(--ink-soft)]">Cuisine</label>
              <input value={cuisine} onChange={(e) => setCuisine(e.target.value)} placeholder="Cantonese" className="w-full border border-[var(--paper-line)] rounded-xl py-1.5 px-3 mt-1 text-sm" />
            </div>
            <div>
              <label className="text-xs cm-mono text-[var(--ink-soft)]">Protein</label>
              <input value={protein} onChange={(e) => setProtein(e.target.value)} placeholder="Chicken" className="w-full border border-[var(--paper-line)] rounded-xl py-1.5 px-3 mt-1 text-sm" />
            </div>
          </div>

          <div>
            <label className="text-xs cm-mono text-[var(--ink-soft)]">Spice level</label>
            <div className="flex gap-1 mt-1">
              {SPICE_LABEL.map((label, i) => (
                <button key={i} onClick={() => setSpice(i)} className={`flex-1 rounded-xl py-1.5 text-xs border ${spice === i ? "cm-btn-paprika border-transparent" : "border-[var(--paper-line)] text-[var(--ink-soft)]"}`}>{i}</button>
              ))}
            </div>
          </div>

          <button onClick={handleSave} className="w-full flex items-center justify-center gap-2 rounded-xl py-3 cm-btn-mustard text-sm font-semibold mt-2"><Check size={16}/> Save dish</button>
        </div>
      </div>
    </div>
  );
}

/* =================================================================
   THEME MODAL
==================================================================*/
function ThemeModal({ theme, setTheme, onClose }) {
  function applyPreset(preset) { setTheme({ ...preset, presetId: preset.id }); }
  function setCustom(key, value) { setTheme((prev) => ({ ...prev, [key]: value })); }
  function resetToPreset() {
    const base = THEMES.find((t) => t.id === theme.presetId) || THEMES[0];
    setTheme({ ...base, presetId: base.id });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="cm-paper relative w-full max-w-md rounded-t-3xl max-h-[85vh] overflow-y-auto cm-scrollbar cm-fade-in">
        <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-[var(--paper-line)] sticky top-0 cm-paper">
          <h2 className="cm-display text-xl text-[var(--ink)]">Customize</h2>
          <button onClick={onClose} className="p-2 text-[var(--ink-soft)]"><X size={18}/></button>
        </div>

        <div className="px-5 py-4 flex flex-col gap-5">
          <div>
            <p className="text-xs cm-mono text-[var(--ink-soft)] mb-2">THEMES</p>
            <div className="grid grid-cols-4 gap-3">
              {THEMES.map((t) => (
                <button key={t.id} onClick={() => applyPreset(t)} className="flex flex-col items-center gap-1.5">
                  <div className={`cm-swatch ${theme.presetId === t.id ? "selected" : ""}`} style={{ background: t.ink, color: t.mustard }}>
                    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${t.mustard} 0%, ${t.mustard} 50%, ${t.paprika} 50%, ${t.paprika} 100%)`, opacity: 0.9 }} />
                  </div>
                  <span className="text-[10px] cm-mono text-[var(--ink-soft)] text-center leading-tight">{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs cm-mono text-[var(--ink-soft)]">CUSTOM ACCENTS</p>
              <button onClick={resetToPreset} className="flex items-center gap-1 text-[10px] cm-mono text-[var(--ink-soft)]"><RotateCcw size={11}/> reset</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 border border-[var(--paper-line)] rounded-2xl p-2">
                <input type="color" value={theme.mustard} onChange={(e) => setCustom("mustard", e.target.value)} className="w-9 h-9 rounded-xl" />
                <div><p className="text-xs text-[var(--ink)]">Primary</p><p className="text-[10px] cm-mono text-[var(--ink-soft)]">{theme.mustard}</p></div>
              </div>
              <div className="flex items-center gap-2 border border-[var(--paper-line)] rounded-2xl p-2">
                <input type="color" value={theme.paprika} onChange={(e) => setCustom("paprika", e.target.value)} className="w-9 h-9 rounded-xl" />
                <div><p className="text-xs text-[var(--ink)]">Secondary</p><p className="text-[10px] cm-mono text-[var(--ink-soft)]">{theme.paprika}</p></div>
              </div>
              <div className="flex items-center gap-2 border border-[var(--paper-line)] rounded-2xl p-2 col-span-2">
                <input type="color" value={theme.paper} onChange={(e) => setCustom("paper", e.target.value)} className="w-9 h-9 rounded-xl" />
                <div><p className="text-xs text-[var(--ink)]">Background</p><p className="text-[10px] cm-mono text-[var(--ink-soft)]">{theme.paper}</p></div>
              </div>
            </div>
            <p className="text-[11px] text-[var(--ink-soft)] mt-2">Primary is the highlight color on Gary's menu and buttons. Secondary is the accent on Ida's kitchen side. Background is Ida's kitchen page color.</p>
          </div>

          <p className="cm-mono text-[10px] text-[var(--ink-soft)] text-center pt-2 border-t border-[var(--paper-line)]">Changes apply for both of you and save automatically.</p>
        </div>
      </div>
    </div>
  );
}
