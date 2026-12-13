// Lecteur de PDF : importe les Clarificateurs prétirés d'un PDF que le MJ possède.
// Le système ne contient AUCUN mot du livre : les titres des feuilles sont reconnus par
// empreinte (hachage du texte normalisé), et tous les textes importés (noms, attributs,
// compétences, équipement…) sont lus dans le PDF du MJ, sur son ordinateur. Rien n'est envoyé.
// Partie pure (sans Foundry) : lignesDePage, analyserPages — testables sous Node.

/** Texte normalisé : majuscules, sans accents, apostrophes droites, espaces simples. */
export function normaliser(s) {
  return String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim().toUpperCase();
}

/** Empreinte courte (djb2, base 36). */
export function empreinte(txt) {
  let h = 5381;
  const s = String(txt ?? "");
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

// Empreintes des titres de la feuille de personnage (voir sources/ancres-pdf.mjs pour les recalculer)
export const ANCRES = {
  facePublique: "sr18nc",
  faceCachee: "1eie7dm",
  nom: "376m9b",
  equipe: "n731er",
  cic: "376cus",
  groupe: "viipzl",
  plomb1: "1glmnpj",
  plomb2: "m7yes",
  blessures: "19qmqyl",
  drapeaux: "10a898f",
  xp: "1usn5ze",
  reserve: "19vat4w",
  objectifsMission: "hao1tm",
  equipement: "439iwy",
  faveursGroupe: "1siqeh9",
  societe: "pf5lq4",
  objectifSecret: "1nx0emp",
  faveursSociete: "dbht6g",
  pouvoir: "16mwvbm",
  prohibe: "jge6j",
  preuves: "1nghgsv",
  notes: "66nlko",
};
const PAR_EMPREINTE = () => Object.fromEntries(Object.entries(ANCRES).map(([k, v]) => [v, k]));

const NOMBRE = /^[+\-−–]?\d{1,2}$/;
const NOM_CLONE = /^[\p{L}]+(?:[\p{L}'’]*)-[\p{L}]{1,2}-[\p{L}]{3}-\d{1,2}$/u;
// Filigrane d'achat (nom du client, numéro de commande) : jamais importé
const FILIGRANE = /\(Order #\d+\)|Customer \(Order/i;

/**
 * Regroupe les morceaux de texte de pdf.js en lignes de cellules.
 * items : [{ str, transform: [a, b, c, d, x, y], width, height }]
 * Deux morceaux proches (écart < 0,6 × hauteur) forment une même cellule.
 */
export function lignesDePage(items) {
  const morceaux = items
    .filter(it => it.str && it.str.trim())
    .map(it => ({ t: it.str, x: it.transform[4], y: it.transform[5], w: it.width ?? 0, h: Math.abs(it.transform[3]) || it.height || 10 }));
  morceaux.sort((a, b) => b.y - a.y || a.x - b.x);
  const lignes = [];
  for (const m of morceaux) {
    let l = lignes.find(li => Math.abs(li.y - m.y) <= Math.max(2, m.h * 0.35));
    if (!l) { l = { y: m.y, morceaux: [] }; lignes.push(l); }
    l.morceaux.push(m);
  }
  lignes.sort((a, b) => b.y - a.y);
  return lignes.map(l => {
    l.morceaux.sort((a, b) => a.x - b.x);
    const cellules = [];
    for (const m of l.morceaux) {
      const c = cellules[cellules.length - 1];
      const ecart = c ? m.x - (c.x + c.w) : Infinity;
      if (c && ecart < m.h * 0.6) {
        c.t += (ecart > m.h * 0.12 && !c.t.endsWith(" ") && !m.t.startsWith(" ") ? " " : "") + m.t;
        c.w = m.x + m.w - c.x;
      } else cellules.push({ t: m.t, x: m.x, w: m.w, h: m.h });
    }
    for (const c of cellules) c.t = c.t.replace(/\s+/g, " ").trim();
    return { y: Math.round(l.y * 10) / 10, cellules: cellules.filter(c => c.t) };
  }).filter(l => l.cellules.length && !l.cellules.some(c => FILIGRANE.test(c.t)));
}

/** Ancre au début d'une cellule : { cle, reste } (jusqu'à 6 mots). */
function ancreDe(texte, table) {
  const mots = String(texte).split(/\s+/);
  for (let k = Math.min(6, mots.length); k >= 1; k--) {
    const cle = table[empreinte(normaliser(mots.slice(0, k).join(" ")))];
    if (cle) return { cle, reste: mots.slice(k).join(" ").trim() };
  }
  return null;
}

/** Repère les ancres d'une page : { cle: { ligne, cellule, reste, x, y } }. */
function reperer(page, table) {
  const out = {};
  page.lignes.forEach((l, i) => {
    l.cellules.forEach((c, j) => {
      const a = ancreDe(c.t, table);
      if (a && !out[a.cle]) out[a.cle] = { ...a, i, j, x: c.x, y: l.y, w: c.w };
      // Titre coupé sur deux cellules voisines
      const suivante = l.cellules[j + 1];
      if (!a && suivante) {
        const b = ancreDe(`${c.t} ${suivante.t}`, table);
        if (b && !out[b.cle]) out[b.cle] = { ...b, i, j: j + 1, x: c.x, y: l.y, w: suivante.x + suivante.w - c.x };
      }
    });
  });
  return out;
}

const estAncre = (t, table) => !!ancreDe(t, table);

/** Texte à droite d'une ancre, sur la même ligne (ou le reste de sa cellule). */
function aDroite(page, a, table, xMax = Infinity) {
  if (!a) return "";
  if (a.reste) return a.reste;
  const l = page.lignes[a.i];
  return l.cellules.slice(a.j + 1).filter(c => c.x < xMax && !estAncre(c.t, table)).map(c => c.t).join(" ").trim();
}

/** Lignes de texte sous une ancre, dans une colonne [x0, x1[, jusqu'à yMin (exclu) ou une autre ancre. */
function dessous(page, a, table, { x0 = -Infinity, x1 = Infinity, yMin = -Infinity, max = 40, memeLigne = false } = {}) {
  if (!a) return [];
  const out = [];
  if (memeLigne) {
    const t = aDroite(page, a, table, x1);
    if (t) out.push(t);
  }
  for (let i = a.i + 1; i < page.lignes.length && out.length < max; i++) {
    const l = page.lignes[i];
    if (l.y <= yMin) break;
    const cs = l.cellules.filter(c => c.x + c.w / 2 >= x0 && c.x + c.w / 2 < x1);
    if (cs.some(c => estAncre(c.t, table))) break;
    // Titre de partie (ligne entière en majuscules) : fin du bloc
    const toute = l.cellules.map(c => c.t).join(" ");
    if (toute.replace(/[^\p{L}]/gu, "").length >= 8 && toute === toute.toUpperCase()) break;
    const t = cs.map(c => c.t).join(" ").trim();
    if (t) out.push(t);
  }
  return out;
}

/** Bloc des attributs : 5 lignes de 4 paires (texte, nombre). Purement structurel. */
function blocAttributs(page) {
  const paires = l => {
    const cs = l.cellules;
    const p = [];
    for (let k = 0; k < cs.length - 1; k++) {
      if (!NOMBRE.test(cs[k].t) && NOMBRE.test(cs[k + 1].t)) { p.push({ label: cs[k].t, v: Number(cs[k + 1].t.replace(/[−–]/, "-")), x: cs[k].x }); k++; }
    }
    return p;
  };
  for (let i = 0; i + 4 < page.lignes.length; i++) {
    const tetes = paires(page.lignes[i]);
    if (tetes.length !== 4) continue;
    const rangs = [1, 2, 3, 4].map(d => paires(page.lignes[i + d]));
    if (rangs.every(r => r.length === 4)) return { i, tetes, rangs, yFin: page.lignes[i + 4].y };
  }
  return null;
}

const html = lignes => lignes.filter(Boolean).map(t => `<p>${String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`).join("");

/** Nom de clone « Prénom-X-SEC-n » avec la casse habituelle. */
export function nomPropre(n) {
  const p = String(n).trim().split("-");
  if (p.length < 4) return String(n).trim();
  return [p[0].charAt(0).toUpperCase() + p[0].slice(1).toLowerCase(), ...p.slice(1, -1).map(s => s.toUpperCase()), p.at(-1)].join("-");
}

/** Phrase avec une majuscule : « TITRE EN CAPITALES » → « Titre en capitales ». */
const phrase = t => { const s = String(t).trim().toLowerCase(); return s.charAt(0).toUpperCase() + s.slice(1); };
const titre = t => String(t).trim().toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

/** Joint les lignes d'un paragraphe (coupures de mise en page). */
const paragraphe = lignes => lignes.join(" ").replace(/\s+/g, " ").trim();

/**
 * Analyse des pages (sortie de lignesDePage) → { personnages, libelles }.
 * STRUCTURE : ordre des attributs et compétences du système, pour placer les valeurs lues.
 */
export function analyserPages(pages, STRUCTURE) {
  const table = PAR_EMPREINTE();
  const attrs = Object.keys(STRUCTURE);
  const personnages = [];
  const libelles = { attributs: {}, competences: {}, champs: {} };
  const parNom = new Map();
  for (const page of pages) {
    const A = reperer(page, table);
    if (A.facePublique && A.nom) {
      const nom = aDroite(page, A.nom, table, A.equipe?.x ?? Infinity);
      if (!NOM_CLONE.test(nom)) continue;
      const bloc = blocAttributs(page);
      if (!bloc) continue;
      const p = { nom: nomPropre(nom), pages: [page.n], system: { abilities: {}, secrets: {} }, objets: [] };
      // Attributs et compétences : colonnes = attributs, rangées = compétences (ordre du système)
      bloc.tetes.forEach((t, a) => {
        const cle = attrs[a];
        libelles.attributs[cle] ??= titre(t.label);
        const skills = {};
        STRUCTURE[cle].forEach((comp, r) => {
          const c = bloc.rangs[r][a];
          skills[comp] = { value: c.v };
          libelles.competences[comp] ??= c.label;
        });
        p.system.abilities[cle] = { skills };
      });
      // Identité
      const xEquipe = A.equipe?.x ?? Infinity;
      p.system.team = aDroite(page, A.equipe, table);
      const xGroupe = A.groupe?.x ?? A.equipe?.x ?? Infinity;
      p.system.serviceGroup = paragraphe(dessous(page, A.groupe, table, { x0: xGroupe - 40, yMin: (A.plomb1 ?? A.plomb2)?.y ?? -Infinity, max: 3, memeLigne: true }));
      const xP2 = A.plomb2?.x ?? xEquipe;
      const finPlombs = bloc ? page.lignes[bloc.i].y : -Infinity;
      p.system.treasonButton = paragraphe(dessous(page, A.plomb1, table, { x1: xP2 - 20, yMin: finPlombs, memeLigne: true }));
      p.system.violenceButton = paragraphe(dessous(page, A.plomb2, table, { x0: xP2 - 20, yMin: finPlombs, memeLigne: true }));
      // Bien-être : XP et réserve (nombres sous leur titre)
      const nombreSous = a => {
        if (!a) return null;
        for (let i = a.i + 1; i < Math.min(page.lignes.length, a.i + 8); i++) {
          const c = page.lignes[i].cellules.find(c => /^\d{1,4}$/.test(c.t) && Math.abs((c.x + c.w / 2) - (a.x + a.w / 2)) < Math.max(60, a.w));
          if (c) return Number(c.t);
        }
        return null;
      };
      const xp = nombreSous(A.xp), res = nombreSous(A.reserve);
      if (xp !== null) p.system.xp = xp;
      if (res !== null) p.system.moxie = { value: res, max: res };
      // Fonction sociale : objectifs de mission et équipement attribué (deux colonnes)
      const xEq = A.equipement?.x ?? Infinity;
      p.system.missionObjectives = html(dessous(page, A.objectifsMission, table, { x1: xEq - 30 }));
      p.objets = dessous(page, A.equipement, table, { x0: xEq - 40 }).map(t => t.charAt(0).toUpperCase() + t.slice(1));
      for (const [cle, a] of Object.entries({ serviceGroup: A.groupe, treasonButton: A.plomb1, violenceButton: A.plomb2, moxie: A.reserve })) {
        if (a && !a.reste) libelles.champs[cle] ??= phrase(page.lignes[a.i].cellules[a.j].t);
      }
      personnages.push(p);
      parNom.set(normaliser(p.nom), p);
      continue;
    }
    if (A.faceCachee && A.nom) {
      const nom = nomPropre(aDroite(page, A.nom, table, A.faveursGroupe?.x ?? Infinity));
      const p = parNom.get(normaliser(nom));
      if (!p) continue;
      p.pages.push(page.n);
      const xF = A.faveursSociete?.x ?? A.faveursGroupe?.x ?? Infinity;
      const s = p.system.secrets;
      s.secretSociety = html([aDroite(page, A.societe, table, xF)]);
      s.secretObjective = html(dessous(page, A.objectifSecret, table, { x1: xF - 30, memeLigne: true, max: 8 }));
      s.mutantPower = html([aDroite(page, A.pouvoir, table, xF)]);
      s.serviceGroupFavors = html(dessous(page, A.faveursGroupe, table, { x0: xF - 40, max: 6 }));
      s.secretSocietyFavors = html(dessous(page, A.faveursSociete, table, { x0: xF - 40, max: 6 }));
      s.treasonousGear = html(dessous(page, A.prohibe, table, { max: 8 }));
      s.evidence = html(dessous(page, A.preuves, table, { max: 8 }));
      s.notes = html([paragraphe(dessous(page, A.notes, table, { max: 60 }))]);
    }
  }
  return { personnages, libelles };
}
