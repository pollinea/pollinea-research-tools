# pollinea-research-tools

[English](./README.md) · **Français**

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25362765.svg)](https://doi.org/10.5281/zenodo.25362765)
[![CI](https://github.com/pollinea/pollinea-research-tools/actions/workflows/ci.yml/badge.svg)](https://github.com/pollinea/pollinea-research-tools/actions/workflows/ci.yml)
[![Licence : MIT](https://img.shields.io/badge/Licence-MIT-blue.svg)](./LICENSE)
[![Zéro dépendance runtime](https://img.shields.io/badge/d%C3%A9pendances%20runtime-0-brightgreen.svg)](./package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8%2B-3178C6.svg)](./tsconfig.json)
[![Node.js](https://img.shields.io/badge/Node.js-22.18%2B%20%7C%2024-339933.svg)](./package.json)

Moteurs TypeScript purs, sans aucune dépendance d'exécution, propulsant les neuf micro-outils ouverts et locaux (**OT01–OT09**) de [Pollinea Académie](https://academie.pollinea.app/outils).

Chaque moteur est indépendant de tout framework (zéro Next.js, zéro React, zéro dépendance npm en exécution), bilingue (`"fr" | "en"`), déterministe et directement vérifiable par les équipes de recherche, les comités d'éthique (CER / IRB) et les pairs évaluateurs.

---

## Garanties de confidentialité et d'architecture

- **Exécution 100 % côté client :** Tous les moteurs tournent localement dans le navigateur ou sous Node.js via les API standard du Web (`TextEncoder`, `DecompressionStream`, `crypto.subtle`).
- **Zéro appel réseau (OT02–OT09) :** Manuscrits inédits, verbatims d'entretiens, tableaux statistiques, PGD et matrices de subvention ne quittent jamais le poste de la chercheuse ou du chercheur.
- **API scientifiques publiques uniquement (OT01) :** `reference-audit.ts` interroge exclusivement les API ouvertes [OpenAlex](https://openalex.org/) et [Crossref](https://www.crossref.org/) directement depuis le client — aucun serveur Pollinea ni LLM commercial.
- **Logique déterministe (0 IA) :** Aucun appel à un modèle opaque, aucun compte requis, résultats reproductibles et couverts par une suite de tests unitaires automatisés.

---

## Moteurs inclus (OT01–OT09 + utilitaire `.docx` partagé)

| ID | Module | Capacités | Version hébergée en ligne |
| :--- | :--- | :--- | :--- |
| **OT01** | [`src/reference-audit.ts`](./src/reference-audit.ts) | Vérification de DOI et titres en lot, détection de rétractations (OpenAlex + Crossref), analyse BibTeX et APA, rapport d'impact ORCID, exports `.csv`/`.md`/`.bib` nettoyé | [academie.pollinea.app/outils/verificateur-references](https://academie.pollinea.app/outils/verificateur-references) |
| **OT02** | [`src/verbatim-guard.ts`](./src/verbatim-guard.ts) | Détecteur anti-reprise verbatim (12 mots consécutifs) avec exclusion des citations entre guillemets (`« »`, `“ ”`, `" "`), surlignage exact, exports `.md`/`.csv` | [academie.pollinea.app/outils/verificateur-verbatim](https://academie.pollinea.app/outils/verificateur-verbatim) |
| **OT03** | [`src/inter-rater.ts`](./src/inter-rater.ts) | Kappa de Cohen exact ($\kappa$) avec erreur type de Fleiss–Cohen–Everitt (1969) et IC 95 %, Alpha de Krippendorff ($\alpha$, nominal et ordinal, 2+ juges, valeurs manquantes), matrice de confusion et export des désaccords à arbitrer | [academie.pollinea.app/outils/accord-inter-juges](https://academie.pollinea.app/outils/accord-inter-juges) |
| **OT04** | [`src/ai-disclosure.ts`](./src/ai-disclosure.ts) | Générateur bilingue FR/EN de déclaration de transparence IA conforme aux cadres COPE, ICMJE, APA et organismes canadiens (FRQ / CRSH / IRSC), incluant le mode sans IA | [academie.pollinea.app/outils/declaration-transparence-ia](https://academie.pollinea.app/outils/declaration-transparence-ia) |
| **OT05** | [`src/table-masking.ts`](./src/table-masking.ts) | Suppression primaire et secondaire complémentaire des cellules à faible effectif ($n < 5$), détecteur de microdonnées individuelles, extraction HTML jamovi/JASP et CSV/TSV, export JSON scellé D130 | [academie.pollinea.app/outils/masquage-tableaux](https://academie.pollinea.app/outils/masquage-tableaux) |
| **OT06** | [`src/apa-number-guard.ts`](./src/apa-number-guard.ts) | Contrôles APA 7 (`p = 0,000`, `|r| > 1`, `df` manquant, zéro initial) + détection de chiffres fantômes et de transpositions entre texte et tableaux sources | [academie.pollinea.app/outils/verificateur-apa-nombres](https://academie.pollinea.app/outils/verificateur-apa-nombres) |
| **OT07** | [`src/transcript-segmenter.ts`](./src/transcript-segmenter.ts) | Parseur Whisper `.vtt`/`.srt` et tours de parole, identifiants stables `ENT01_T001`, masquage d'entités (noms, organisations, lieux, courriels, téléphones, dates, liste personnalisée) et table de correspondance strictement locale | [academie.pollinea.app/outils/segmenteur-verbatim](https://academie.pollinea.app/outils/segmenteur-verbatim) |
| **OT08** | [`src/dmp-builder.ts`](./src/dmp-builder.ts) | Générateur de Plan de gestion des données (7 rubriques Alliance / FRQ / trois organismes) distinguant **OSF Registries** (préenregistrement) et **Borealis / Dataverse / Zenodo** (dépôt de données), empreinte Web Crypto SHA-256 et export `.docx` OOXML sans dépendance | [academie.pollinea.app/outils/assistant-pgd](https://academie.pollinea.app/outils/assistant-pgd) |
| **OT09** | [`src/grant-matrix.ts`](./src/grant-matrix.ts) | Pré-audit déterministe d'alignement de subvention sur 5 piliers (Lacunes → Objectifs → Méthodes → Échéancier → Budget), garde pilier vide, contrôle de plafond et PHQ, exports `.csv`/`.md`/`.json` | [academie.pollinea.app/outils/matrice-subvention](https://academie.pollinea.app/outils/matrice-subvention) |
| *Partagé* | [`src/browser-docx.ts`](./src/browser-docx.ts) | Extracteur texte `.docx` côté navigateur sans dépendance via `DecompressionStream("deflate-raw")` | Utilisé par OT02, OT06, OT07 |

---

## Démarrage rapide et tests

Nécessite **Node.js 22.18+ ou 24+** (exécution TypeScript native avec `node:test`).

```bash
git clone https://github.com/pollinea/pollinea-research-tools.git
cd pollinea-research-tools

# Lancer toute la suite de tests unitaires (aucune installation requise sur Node 22.18+ / 24)
npm test

# Installer les dépendances de développement (TypeScript + types Node) et vérifier les types
npm install
npm run typecheck
```

### Exemple d'utilisation (Node.js 24 / Bundler navigateur)

```ts
import {
  computeKrippendorffAlpha,
  runGrantPreAudit,
  DEMO_PROJECT_ALIGNED,
} from "./src/index.ts";

// OT03 — Alpha de Krippendorff avec valeurs manquantes
const { alpha } = computeKrippendorffAlpha(
  [
    ["1", "1", null, "1"],
    ["2", "2", "3", "2"],
    ["3", "3", "3", "3"],
  ],
  "ordinal"
);
console.log("Alpha de Krippendorff (ordinal) :", alpha.toFixed(3));

// OT09 — Pré-audit déterministe d'alignement de subvention
const audit = runGrantPreAudit(DEMO_PROJECT_ALIGNED.fr);
console.log(audit.readiness, audit.alignmentScore); // "aligned", 100
```

---

## Stacks open source complémentaires

Pour les besoins de transcription audio locale, de dé-identification NER avancée, de RAG bibliographique local ou de revue systématique hors ligne, consultez nos dépôts complémentaires sur [`github.com/pollinea`](https://github.com/pollinea) :

- [`pollinea/offline-qualitative-station`](https://github.com/pollinea/offline-qualitative-station) — Station qualitative hors réseau (WhisperX + Presidio FR-CA/EN + coffre chiffré + export `.qdpx` et journal SHA-256).
- [`pollinea/sovereign-zotero-rag`](https://github.com/pollinea/sovereign-zotero-rag) — Zotero + Docling + Qdrant + Ollama + Open WebUI avec citations strictes `[Auteur, Année, p. X]`.
- [`pollinea/local-prisma-kit`](https://github.com/pollinea/local-prisma-kit) — Kit local de revue systématique et méta-analyse (ASReview + Docling + Ollama + R `metafor`).

---

## Citation et licence

- **Licence :** [MIT](./LICENSE) — Copyright © 2026 Pollinea / Benoit Plante.
- **Citation :** Voir [`CITATION.cff`](./CITATION.cff) (métadonnées prêtes pour Zenodo et GitHub).
