// Import des Clarificateurs prétirés depuis un PDF que le MJ possède (lu sur son ordinateur, jamais envoyé).
import { ID, CHEMIN } from "./commun.mjs";
import { lignesDePage, analyserPages, normaliser } from "./lecteur-pdf.mjs";
import { STRUCTURE, libellesNeutres, libelles } from "./libelles.mjs";

const { DialogV2 } = foundry.applications.api;
const loc = k => game.i18n.localize(k);
const fmt = (k, d) => game.i18n.format(k, d);
const esc = s => foundry.utils.escapeHTML?.(String(s ?? "")) ?? String(s ?? "");

let pdfjs = null;
async function chargerPdfjs() {
  if (pdfjs) return pdfjs;
  const base = foundry.utils.getRoute(`${CHEMIN}/lib/pdfjs`);
  pdfjs = await import(`${base}/pdf.min.mjs`);
  pdfjs.GlobalWorkerOptions.workerSrc = `${base}/pdf.worker.min.mjs`;
  return pdfjs;
}

/** Lit le texte de toutes les pages d'un fichier PDF (ArrayBuffer). */
export async function lirePdf(donnees, progression = () => {}) {
  const lib = await chargerPdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(donnees), disableFontFace: true, isEvalSupported: false }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    pages.push({ n: i, lignes: lignesDePage(tc.items) });
    page.cleanup?.();
    if (i % 10 === 0) progression(i, doc.numPages);
  }
  await doc.destroy?.();
  return pages;
}

/** Choisir le fichier PDF (sur l'ordinateur du MJ). */
async function choisirFichier() {
  return new Promise(resolve => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,application/pdf";
    input.addEventListener("change", () => resolve(input.files?.[0] ?? null), { once: true });
    input.addEventListener("cancel", () => resolve(null), { once: true });
    input.click();
  });
}

/** Libellés à compléter : seulement ceux qui sont encore neutres. */
export function libellesACompleter(actuels, neutres, lus) {
  const maj = foundry.utils.deepClone(actuels);
  let n = 0;
  for (const groupe of ["attributs", "competences", "champs"]) {
    for (const [k, v] of Object.entries(lus[groupe] ?? {})) {
      if (!v || !(k in (neutres[groupe] ?? {}))) continue;
      if (maj[groupe][k] === neutres[groupe][k] && v !== neutres[groupe][k]) { maj[groupe][k] = v; n++; }
    }
  }
  return { maj, n };
}

export async function ouvrirImportPdf() {
  if (!game.user.isGM) return ui.notifications.warn(loc("PORD.Outils.MJSeul"));
  const ok = await DialogV2.confirm({
    window: { title: loc("PORD.Pdf.Titre"), icon: "fa-solid fa-file-pdf" },
    classes: ["pord", "pord-dialogue-mini"],
    position: { width: 480 },
    content: `<div class="pord-mini-form"><p class="pord-aide">${loc("PORD.Pdf.Aide")}</p></div>`,
    yes: { label: "PORD.Pdf.Choisir", icon: "fa-solid fa-folder-open" },
    no: { label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
    rejectClose: false,
  });
  if (!ok) return null;
  const fichier = await choisirFichier();
  if (!fichier) return null;
  const note = ui.notifications.info(fmt("PORD.Pdf.Lecture", { nom: fichier.name }), { permanent: true });
  let resultat;
  try {
    const pages = await lirePdf(await fichier.arrayBuffer());
    resultat = analyserPages(pages, STRUCTURE);
  } catch (e) {
    console.error(`${ID} | PDF`, e);
    ui.notifications.error(loc("PORD.Pdf.Erreur"));
    return null;
  } finally {
    try { ui.notifications.remove?.(note); } catch { /* ancienne interface */ }
  }
  if (!resultat.personnages.length) {
    ui.notifications.warn(fmt("PORD.Pdf.Aucun", { nom: fichier.name }));
    return null;
  }
  return choisirEtImporter(resultat, fichier.name);
}

async function choisirEtImporter({ personnages, libelles: lus }, nomFichier) {
  const existants = new Map(game.actors.filter(a => a.type === "clarificateur").map(a => [normaliser(a.name), a]));
  const lignes = personnages.map((p, i) => {
    const deja = existants.get(normaliser(p.nom));
    return `<label class="pord-outil-cible"><input type="checkbox" name="p.${i}" checked>
      <span>${esc(p.nom)} <small>(p. ${p.pages.join(", ")})${deja ? ` · ${loc("PORD.Pdf.Existe")}` : ""}</small></span></label>`;
  }).join("");
  const content = `<div class="pord-mini-form">
    <p class="pord-aide">${fmt("PORD.Pdf.Trouves", { n: personnages.length, nom: esc(nomFichier) })}</p>
    <div class="pord-outil-cibles">${lignes}</div>
    <label class="pord-bloc"><span>${loc("PORD.Pdf.Dossier")}</span><input type="text" name="dossier" value="${esc(loc("PORD.Pdf.DossierDefaut"))}"></label>
    <label class="pord-outil-radio"><input type="checkbox" name="majExistants" checked> ${loc("PORD.Pdf.MajExistants")}</label>
    <label class="pord-outil-radio"><input type="checkbox" name="libelles" checked> ${loc("PORD.Pdf.Libelles")}</label>
  </div>`;
  const res = await DialogV2.wait({
    window: { title: loc("PORD.Pdf.Titre"), icon: "fa-solid fa-file-pdf" },
    classes: ["pord", "pord-dialogue-mini", "pord-outil"],
    position: { width: 520 },
    content, rejectClose: false,
    buttons: [
      { action: "ok", label: "PORD.Pdf.Importer", icon: "fa-solid fa-file-import", default: true, callback: (e, b) => new foundry.applications.ux.FormDataExtended(b.form).object },
      { action: "annuler", label: "PORD.Annuler", icon: "fa-solid fa-xmark" },
    ],
  });
  if (!res || typeof res !== "object") return null;

  // Libellés du jeu lus dans le PDF (seulement ceux qui sont encore neutres)
  if (res.libelles) {
    const { maj, n } = libellesACompleter(libelles(), libellesNeutres(), lus);
    if (n) { await game.settings.set(ID, "libelles", maj); ui.notifications.info(fmt("PORD.Pdf.LibellesFaits", { n })); }
  }

  const choisis = personnages.filter((p, i) => res[`p.${i}`]);
  let dossier = null;
  if (res.dossier?.trim()) {
    dossier = game.folders.find(f => f.type === "Actor" && f.name === res.dossier.trim())
      ?? await Folder.create({ name: res.dossier.trim(), type: "Actor", color: "#7a0c10" });
  }
  let crees = 0, maj = 0;
  for (const p of choisis) {
    const deja = existants.get(normaliser(p.nom));
    const objets = p.objets.map(nom => ({ name: nom, type: "equipement" }));
    if (deja) {
      if (!res.majExistants) continue;
      await deja.update({ system: p.system }, { pordSilence: true, pordImport: true });
      const noms = new Set(deja.items.map(it => normaliser(it.name)));
      const manquants = objets.filter(o => !noms.has(normaliser(o.name)));
      if (manquants.length) await deja.createEmbeddedDocuments("Item", manquants);
      maj++;
    } else {
      await Actor.implementation.create({ name: p.nom, type: "clarificateur", folder: dossier?.id ?? null, system: p.system, items: objets, flags: { [ID]: { importPdf: true } } });
      crees++;
    }
  }
  ui.notifications.info(fmt("PORD.Pdf.Fini", { crees, maj }));
  return { crees, maj };
}
