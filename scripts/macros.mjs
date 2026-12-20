// Dossiers de macros créés tout seuls à l'ouverture du monde (par le MJ actif) :
//  1. « Macros de l'Ordinateur » : copie des macros du compendium du système ;
//  2. le dossier personnel du MJ, s'il dépose Data/paranoia-ordinateur-perso/macros/index.json
//     (hors du système, jamais distribué) : ses propres macros, rangées en sous-dossiers.
// Règles : une macro supprimée par le MJ n'est jamais recréée ; une macro modifiée à la main
// n'est jamais écrasée ; une macro intacte est mise à jour quand sa source change.
import { ID, loc, empreinte } from "./commun.mjs";

export const DOSSIER_PERSO = "paranoia-ordinateur-perso/macros";

/**
 * Décide quoi faire d'une macro source (pur, testable).
 * @returns "creer" | "maj" | "rien"
 */
export function decision(source, existante, dejaInstallee) {
  if (!existante) return dejaInstallee ? "rien" : "creer";
  const f = existante.flags?.[ID] ?? {};
  // 0.8.1 : Foundry enlève le saut de ligne final du code d'une macro ; avant 0.8.1, l'empreinte
  // notée était celle du fichier brut. Les deux formes valent donc « intacte ».
  const cmd = String(existante.command ?? "");
  const intacte = !!f.empreinte && [empreinteCode(cmd), empreinte(cmd), empreinte(`${cmd}\n`)].includes(f.empreinte);
  if (!intacte) return "rien";
  if (empreinteCode(source.command) === empreinteCode(cmd) && source.name === existante.name && (source.img ?? "") === (existante.img ?? "")) return "rien";
  return "maj";
}

/** Empreinte du code d'une macro tel que Foundry l'enregistre (espaces au début et à la fin retirés). */
export function empreinteCode(code) {
  return empreinte(String(code ?? "").trim());
}

async function dossier(nom, parent = null, cle) {
  let f = game.folders.find(x => x.type === "Macro" && x.flags?.[ID]?.dossier === cle);
  if (!f) f = await Folder.create({ name: nom, type: "Macro", folder: parent?.id ?? null, color: "#7a0c10", flags: { [ID]: { dossier: cle } } });
  return f;
}

/** Installe une liste de macros sources { cle, name, img, command, sousDossier } dans un dossier. */
async function installer(sources, racine, prefixeCle) {
  const installees = new Set(game.settings.get(ID, "macrosInstallees") ?? []);
  const bilan = { crees: 0, maj: 0 };
  const sousDossiers = {};
  for (const src of sources) {
    const cle = `${prefixeCle}:${src.cle}`;
    const existante = game.macros.find(m => m.flags?.[ID]?.cle === cle);
    const quoi = decision(src, existante, installees.has(cle));
    if (quoi === "rien") { installees.add(cle); continue; }
    let parent = racine;
    if (src.sousDossier) parent = sousDossiers[src.sousDossier] ??= await dossier(src.sousDossier, racine, `${prefixeCle}/${src.sousDossier}`);
    const data = {
      name: src.name, type: "script", img: src.img || "icons/svg/dice-target.svg", command: src.command,
      flags: { [ID]: { cle, empreinte: empreinteCode(src.command) } },
    };
    try {
      if (quoi === "creer") {
        // Macro destinée aux joueurs (flag « joueurs ») : visible et lançable par tous dès sa création
        const droits = src.joueurs ? { ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER } } : {};
        await Macro.create({ ...data, ...droits, folder: parent.id }); bilan.crees++;
      }
      else { await existante.update(data); bilan.maj++; }
      installees.add(cle);
    } catch (e) { console.error(`${ID} | macro ${src.name}`, e); }
  }
  await game.settings.set(ID, "macrosInstallees", [...installees]);
  return bilan;
}

/** Supprime les macros dont la clé est retirée et note qu'elles ne doivent pas revenir. */
async function retirer(cles, prefixeCle) {
  const installees = new Set(game.settings.get(ID, "macrosInstallees") ?? []);
  let n = 0;
  for (const c of cles) {
    const cle = `${prefixeCle}:${c}`;
    for (const m of game.macros.filter(x => x.flags?.[ID]?.cle === cle)) {
      try { await m.delete(); n++; } catch (e) { console.error(`${ID} | retrait ${m.name}`, e); }
    }
    installees.add(cle);
  }
  await game.settings.set(ID, "macrosInstallees", [...installees]);
  // Sous-dossiers devenus vides (créés par nous) : retirés aussi.
  for (const f of game.folders.filter(x => x.type === "Macro" && String(x.flags?.[ID]?.dossier ?? "").startsWith(`${prefixeCle}/`))) {
    if (!f.contents.length && !f.children?.length) { try { await f.delete(); } catch (e) { console.warn(`${ID} | dossier ${f.name}`, e); } }
  }
  return n;
}

/** Macros du compendium du système. */
async function sourcesSysteme() {
  const pack = game.packs.get(`${ID}.macros`);
  if (!pack) return [];
  const docs = await pack.getDocuments();
  return docs.map(m => ({ cle: m.flags?.[ID]?.cle ?? m.id, name: m.name, img: m.img, command: m.command, ordre: m.sort ?? 0, joueurs: !!m.flags?.[ID]?.joueurs }))
    .sort((a, b) => a.ordre - b.ordre);
}

/** Macros personnelles : index.json = { dossier, macros: [{ cle, nom, img, fichier, dossier }] }. */
export async function sourcesPerso() {
  const base = foundry.utils.getRoute(DOSSIER_PERSO);
  let index;
  try {
    const r = await fetch(`${base}/index.json?t=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return null;
    index = await r.json();
  } catch { return null; }
  const out = [];
  for (const m of index.macros ?? []) {
    if (!m?.fichier || !m?.nom) continue;
    try {
      const r = await fetch(`${base}/${m.fichier}?t=${Date.now()}`, { cache: "no-store" });
      if (!r.ok) { console.warn(`${ID} | macro perso introuvable`, m.fichier); continue; }
      const img = m.img && !/^(icons|systems|modules|https?:)\/?/.test(m.img) && !m.img.includes("/") ? `${DOSSIER_PERSO}/${m.img}` : m.img;
      out.push({ cle: m.cle ?? m.fichier, name: m.nom, img, command: await r.text(), sousDossier: m.dossier ?? "" });
    } catch (e) { console.warn(`${ID} | macro perso`, m.fichier, e); }
  }
  const retirees = (index.retirees ?? []).filter(c => typeof c === "string" && c);
  return { nom: index.dossier || loc("PORD.Macros.Perso"), macros: out, retirees };
}

export function enregistrerMacros() {
  game.settings.register(ID, "macrosAuto", {
    name: "PORD.Macros.Reglage", hint: "PORD.Macros.ReglageAide",
    scope: "world", config: true, type: Boolean, default: true,
  });
  game.settings.register(ID, "macrosInstallees", { scope: "world", config: false, type: Array, default: [] });
}

/** Appelé au ready par le MJ actif. */
export async function installerMacros({ forcer = false } = {}) {
  if (!game.user.isGM) return;
  if (!forcer && !game.settings.get(ID, "macrosAuto")) return;
  const faits = [];
  const sys = await sourcesSysteme();
  if (sys.length) {
    const racine = await dossier(loc("PORD.Macros.Systeme"), null, "systeme");
    const b = await installer(sys, racine, "systeme");
    if (b.crees || b.maj) faits.push(game.i18n.format("PORD.Macros.Bilan", { dossier: racine.name, crees: b.crees, maj: b.maj }));
  }
  const perso = await sourcesPerso();
  if (perso?.macros?.length) {
    const racine = await dossier(perso.nom, null, "perso");
    const b = await installer(perso.macros, racine, "perso");
    if (b.crees || b.maj) faits.push(game.i18n.format("PORD.Macros.Bilan", { dossier: racine.name, crees: b.crees, maj: b.maj }));
  }
  // 0.7.3 : macros retirées par le MJ (index.json « retirees ») : supprimées une fois, jamais recréées.
  if (perso?.retirees?.length) {
    const n = await retirer(perso.retirees, "perso");
    if (n) faits.push(game.i18n.format("PORD.Macros.Retirees", { n }));
  }
  if (faits.length) ui.notifications.info(faits.join(" · "));
}
