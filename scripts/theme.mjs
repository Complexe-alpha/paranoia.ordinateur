// Thème « Complexe Alpha » pour toute l'interface (réglage propre à chaque ordinateur).
// Le CSS est dans styles/systeme.css, tout l'habillage global est sous body.pord-theme.
import { ID } from "./commun.mjs";

const lire = k => { try { return game.settings.get(ID, k); } catch { return undefined; } };
const heure = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };

function majBandeau() {
  let b = document.getElementById("pord-bandeau");
  const voulu = lire("theme") !== false && lire("bandeau") !== false;
  if (!voulu) { b?.remove(); return; }
  if (!b) { b = document.createElement("div"); b.id = "pord-bandeau"; document.body.appendChild(b); }
  const acc = game.user?.isGM ? "ULTRAVIOLET" : "ROUGE";
  b.innerHTML = `<span class="pord-oeil-mini"></span>${game.i18n.format("PORD.Theme.Bandeau", { acc, heure: heure() })}`;
}

/** Schéma effectif des fiches et cartes : "clair" ou "sombre". */
export function paletteEffective() {
  const p = lire("palette") ?? "auto";
  if (p === "clair" || p === "sombre") return p;
  let schema = "";
  try { schema = game.settings.get("core", "uiConfig")?.colorScheme?.applications ?? ""; } catch { /* v12 */ }
  if (!schema) {
    if (document.body.classList.contains("theme-light")) schema = "light";
    else if (document.body.classList.contains("theme-dark")) schema = "dark";
    else schema = window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  return schema === "light" ? "clair" : "sombre";
}

/** Un ancien thème d'interface (classe dv-theme, bandeau #dv-bandeau, d'un module privé) peut être resté actif :
 *  quand notre thème est allumé, on l'écarte pour qu'il ne repeigne pas l'interface en sombre. */
function ecarterAncienTheme() {
  if (lire("theme") === false) return;
  const b = document.body;
  if (b.classList.contains("dv-theme")) b.classList.remove("dv-theme");
  if (b.classList.contains("dv-masquer")) b.classList.remove("dv-masquer");
  document.getElementById("dv-bandeau")?.remove();
}
let surveillance = null;
function surveillerAncienTheme() {
  if (surveillance || typeof MutationObserver === "undefined") return;
  surveillance = new MutationObserver(() => ecarterAncienTheme());
  surveillance.observe(document.body, { attributes: true, attributeFilter: ["class"], childList: true });
}

export function appliquerTheme() {
  ecarterAncienTheme();
  surveillerAncienTheme();
  document.body.classList.toggle("pord-theme", lire("theme") !== false);
  document.body.classList.toggle("pord-clair", paletteEffective() === "clair");
  document.body.classList.toggle("pord-tchat-sombre", lire("tchat") === "sombre");
  majBandeau();
}

export function enregistrerTheme() {
  game.settings.register(ID, "theme", {
    name: "PORD.Theme.Nom", hint: "PORD.Theme.Aide",
    scope: "client", config: true, type: Boolean, default: true, onChange: appliquerTheme,
  });
  game.settings.register(ID, "bandeau", {
    name: "PORD.Theme.BandeauNom", hint: "PORD.Theme.BandeauAide",
    scope: "client", config: true, type: Boolean, default: true, onChange: appliquerTheme,
  });
  game.settings.register(ID, "palette", {
    name: "PORD.Theme.Palette", hint: "PORD.Theme.PaletteAide",
    scope: "client", config: true, type: String, default: "clair", onChange: appliquerTheme,
    choices: { auto: "PORD.Theme.PaletteAuto", sombre: "PORD.Theme.PaletteSombre", clair: "PORD.Theme.PaletteClair" },
  });
  game.settings.register(ID, "tchat", {
    name: "PORD.Theme.Tchat", hint: "PORD.Theme.TchatAide",
    scope: "client", config: true, type: String, default: "clair", onChange: appliquerTheme,
    choices: { clair: "PORD.Theme.TchatClair", sombre: "PORD.Theme.TchatSombre" },
  });
  Hooks.on("clientSettingChanged", key => { if (key === "core.uiConfig") appliquerTheme(); });
  window.matchMedia?.("(prefers-color-scheme: light)").addEventListener?.("change", appliquerTheme);
  if (lire("theme") !== false) document.body.classList.add("pord-theme");
  setInterval(() => { if (document.getElementById("pord-bandeau")) majBandeau(); }, 60_000);
}

/** 0.7.0 : l'interface claire suit le thème « Complexe Alpha ». S'il avait été coupé, on le rallume une seule fois. */
export async function activerThemeUneFois() {
  const cle = `${ID}.theme070`;
  try {
    if (localStorage.getItem(cle)) return;
    localStorage.setItem(cle, "1");
    if (lire("theme") === false) {
      await game.settings.set(ID, "theme", true);
      ui.notifications.info(game.i18n.localize("PORD.Theme.Rallume"));
    }
  } catch { /* stockage indisponible */ }
}
