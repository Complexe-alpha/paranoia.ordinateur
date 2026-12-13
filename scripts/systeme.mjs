// Paranoia : l'Ordinateur (système non officiel) — point d'entrée.
import { ID, CHEMIN, ACCREDITATIONS } from "./commun.mjs";
import { ClarificateurData, EquipementData } from "./donnees.mjs";
import { enregistrerReglageLibelles, libelles, FenetreLibelles } from "./libelles.mjs";
import { FicheClarificateur } from "./fiche-clarificateur.mjs";
import { FicheEquipement } from "./fiche-objet.mjs";
import { ouvrirJet, lancerJet } from "./jet.mjs";
import { enregistrerTheme, appliquerTheme, activerThemeUneFois } from "./theme.mjs";
import { ActeurParanoia } from "./acteur.mjs";
import { annoncer, brancherTchat, brancherSocket } from "./evenements.mjs";
import { dialogueXP, dialogueClone, dialogueAccreditation } from "./dialogues.mjs";
import { SCHEMA, enregistrerReglageSchema, migrerMonde, schemaDuMonde } from "./migration.mjs";
import * as regles from "./regles.mjs";
import { appliquerReglagesPerso } from "./perso.mjs";
import { outils } from "./outils-mj.mjs";
import { nettoyerNotes } from "./outils-textes.mjs";
import { enregistrerBanque } from "./banque.mjs";
import { enregistrerVideos } from "./outils-spectacle.mjs";
import { suivreDemandes } from "./outils-jet.mjs";
import { enregistrerMacros, installerMacros } from "./macros.mjs";
import { ouvrirImportPdf } from "./import-pdf.mjs";
import { enregistrerVoix, parler } from "./voix.mjs";
import { enregistrerEffets, montrerEffet } from "./effets.mjs";
import { brancherAide, ouvrirAide, installerGuidePerso } from "./aide.mjs";
import { enregistrerSons, ouvrirConsole, jouer, sonPour, FenetreSons, ConsoleOrdinateur } from "./sons.mjs";

Hooks.once("init", () => {
  // L'API d'abord : les macros en dépendent, même si un réglage plus bas échouait.
  game.system.api = {
    ouvrirJet, lancerJet, libelles, FenetreLibelles, ACCREDITATIONS,
    annoncer, dialogueXP, dialogueClone, dialogueAccreditation,
    migrerMonde, schema: SCHEMA, schemaDuMonde, regles,
    ouvrirConsole, jouer, sonPour, FenetreSons, ConsoleOrdinateur,
    outils, installerMacros, parler, montrerEffet, importerPdf: ouvrirImportPdf, ouvrirAide,
  };

  // Classe d'acteur maison : toutes les règles mécaniques passent par elle
  CONFIG.Actor.documentClass = ActeurParanoia;
  CONFIG.Actor.dataModels.clarificateur = ClarificateurData;
  CONFIG.Item.dataModels.equipement = EquipementData;
  CONFIG.Actor.typeLabels ??= {};
  CONFIG.Actor.typeLabels.clarificateur = "TYPES.Actor.clarificateur";
  CONFIG.Item.typeLabels ??= {};
  CONFIG.Item.typeLabels.equipement = "TYPES.Item.equipement";
  CONFIG.Actor.trackableAttributes = {
    clarificateur: { bar: ["health", "moxie", "flag"], value: ["xp"] },
  };

  const DSC = foundry.applications.apps.DocumentSheetConfig;
  DSC.registerSheet(Actor, ID, FicheClarificateur, {
    types: ["clarificateur"], makeDefault: true, label: "PORD.Fiche.Clarificateur",
  });
  DSC.registerSheet(Item, ID, FicheEquipement, {
    types: ["equipement"], makeDefault: true, label: "PORD.Fiche.Equipement",
  });

  enregistrerReglageLibelles();
  enregistrerTheme();
  enregistrerReglageSchema();
  game.settings.register(ID, "avertissementVu", { scope: "world", config: false, type: Boolean, default: false });
  game.settings.register(ID, "annonces", {
    name: "PORD.Reglage.Annonces", hint: "PORD.Reglage.AnnoncesAide",
    scope: "world", config: true, type: String, default: "tous",
    choices: { tous: "PORD.Reglage.AnnoncesTous", mj: "PORD.Reglage.AnnoncesMJ", aucune: "PORD.Reglage.AnnoncesAucune" },
  });
  game.settings.register(ID, "joueursLibres", {
    name: "PORD.Reglage.JoueursLibres", hint: "PORD.Reglage.JoueursLibresAide",
    scope: "world", config: true, type: Boolean, default: false,
  });
  brancherTchat();
  suivreDemandes();
  enregistrerSons();
  enregistrerBanque();
  enregistrerVideos();
  try { enregistrerVoix(); } catch (e) { console.error(`${ID} | voix`, e); }
  try { enregistrerEffets(); } catch (e) { console.error(`${ID} | effets`, e); }
  enregistrerMacros();
  brancherAide();
  // Bouton « Importer un PDF » dans l'onglet Acteurs (MJ)
  Hooks.on("renderActorDirectory", (app, html) => {
    if (!game.user.isGM) return;
    const el = html instanceof HTMLElement ? html : html?.[0];
    const zone = el?.querySelector(".header-actions");
    if (!zone || zone.querySelector(".pord-import-pdf")) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "pord-import-pdf";
    b.innerHTML = `<i class="fa-solid fa-file-pdf"></i> ${game.i18n.localize("PORD.Pdf.Bouton")}`;
    b.addEventListener("click", () => ouvrirImportPdf());
    zone.append(b);
  });

  // Les cartes de jet montrent la Réserve actuelle : on les redessine quand elle change
  Hooks.on("updateActor", (actor, changes) => {
    if (!foundry.utils.hasProperty(changes, "system.moxie")) return;
    for (const m of game.messages.contents.slice(-30)) {
      if (m.flags?.[ID]?.jet && m.flags[ID].acteur === actor.uuid) {
        try { ui.chat?.updateMessage?.(m); } catch { /* ancienne interface */ }
      }
    }
  });

  // Les acteurs s'ouvrent sur un jeton lié, barres Santé et Réserve
  Hooks.on("preCreateActor", (actor, data) => {
    if (actor.type !== "clarificateur") return;
    actor.updateSource({
      "prototypeToken.actorLink": true,
      "prototypeToken.disposition": CONST.TOKEN_DISPOSITIONS.FRIENDLY,
      "prototypeToken.bar1.attribute": "health",
      "prototypeToken.bar2.attribute": "moxie",
      "prototypeToken.displayBars": CONST.TOKEN_DISPLAY_MODES.OWNER,
    });
  });

});

Hooks.once("ready", async () => {
  await activerThemeUneFois();
  appliquerTheme();
  brancherSocket();
  // Migration des données (un seul MJ, le MJ actif)
  if (game.user.isGM && game.users.activeGM?.id === game.user.id) {
    try { await migrerMonde(); } catch (e) { console.error(`${ID} | migration`, e); }
    try { await appliquerReglagesPerso(); } catch (e) { console.error(`${ID} | réglages perso`, e); }
    try { await installerMacros(); } catch (e) { console.error(`${ID} | macros`, e); }
    try { await installerGuidePerso(); } catch (e) { console.error(`${ID} | guide perso`, e); }
    nettoyerNotes();
  }
  if (game.user.isGM && !game.settings.get(ID, "avertissementVu")) {
    await foundry.applications.api.DialogV2.prompt({
      window: { title: "PORD.Avertissement.Titre", icon: "fa-solid fa-eye" },
      classes: ["pord", "pord-avertissement"],
      position: { width: 520 },
      content: await foundry.applications.handlebars.renderTemplate(`${CHEMIN}/templates/avertissement.hbs`, {}),
      ok: { label: "PORD.Avertissement.Compris", icon: "fa-solid fa-check" },
      rejectClose: false,
    });
    await game.settings.set(ID, "avertissementVu", true);
  }
});

