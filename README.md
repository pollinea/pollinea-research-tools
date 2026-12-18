# pollinea-research-tools

**English** · [Français](./README.fr.md)

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25362765.svg)](https://doi.org/10.5281/zenodo.25362765)
[![CI](https://github.com/pollinea/pollinea-research-tools/actions/workflows/ci.yml/badge.svg)](https://github.com/pollinea/pollinea-research-tools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Zero Runtime Dependencies](https://img.shields.io/badge/runtime%20deps-0-brightgreen.svg)](./package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8%2B-3178C6.svg)](./tsconfig.json)
[![Node.js](https://img.shields.io/badge/Node.js-22.18%2B%20%7C%2024-339933.svg)](./package.json)

Zero-runtime-dependency, pure TypeScript browser engines powering the nine free, client-side open research micro-tools (**OT01–OT09**) of [Pollinea Académie](https://academie.pollinea.app/outils).

Every engine is framework-agnostic (zero Next.js, zero React, zero npm runtime dependencies), fully bilingual (`"fr" | "en"`), deterministic, and directly auditable by researchers, ethics boards (IRB/REB), and methodological reviewers.

---

## Privacy & Architecture Guarantees

- **100% client-side execution:** All engines run locally in the browser or Node.js using standard Web Platform APIs (`TextEncoder`, `DecompressionStream`, `crypto.subtle`).
- **Zero network calls (OT02–OT09):** Unpublished manuscripts, qualitative interview transcripts, statistical tables, DMPs, and grant outlines never leave the researcher's device.
- **Public scholarly registries only (OT01):** `reference-audit.ts` queries only the public open scholarly APIs of [OpenAlex](https://openalex.org/) and [Crossref](https://www.crossref.org/) directly from the client — never any Pollinea backend or commercial LLM.
- **Deterministic logic (0 AI):** No opaque model calls, no account required, reproducible results with automated unit tests.

---

## Included Engines (OT01–OT09 + Shared `.docx` Utility)

| ID | Module | Capabilities | Live Hosted Tool |
| :--- | :--- | :--- | :--- |
| **OT01** | [`src/reference-audit.ts`](./src/reference-audit.ts) | Batch DOI & title verification, retraction detection (OpenAlex + Crossref), BibTeX & APA text parsing, ORCID impact reports, `.csv`/`.md`/clean `.bib` export | [academie.pollinea.app/outils/verificateur-references](https://academie.pollinea.app/outils/verificateur-references) |
| **OT02** | [`src/verbatim-guard.ts`](./src/verbatim-guard.ts) | 12-word consecutive verbatim overlap detector with quoted citation exclusion (`« »`, `“ ”`, `" "`), highlighted spans, `.md`/`.csv` reports | [academie.pollinea.app/outils/verificateur-verbatim](https://academie.pollinea.app/outils/verificateur-verbatim) |
| **OT03** | [`src/inter-rater.ts`](./src/inter-rater.ts) | Exact Cohen's Kappa ($\kappa$) with Fleiss–Cohen–Everitt (1969) SE & 95% CI, Krippendorff's Alpha ($\alpha$, nominal & ordinal, 2+ raters, missing values), confusion matrix & disagreement arbitration export | [academie.pollinea.app/outils/accord-inter-juges](https://academie.pollinea.app/outils/accord-inter-juges) |
| **OT04** | [`src/ai-disclosure.ts`](./src/ai-disclosure.ts) | Bilingual FR/EN AI transparency statement generator aligned with COPE, ICMJE, APA, and Canadian funding agencies (FRQ / SSHRC / CIHR), including explicit no-AI mode | [academie.pollinea.app/outils/declaration-transparence-ia](https://academie.pollinea.app/outils/declaration-transparence-ia) |
| **OT05** | [`src/table-masking.ts`](./src/table-masking.ts) | Primary & complementary secondary cell suppression ($n < 5$), participant-level microdata trap detector, jamovi/JASP HTML & CSV/TSV parser, D130 sealed JSON export | [academie.pollinea.app/outils/masquage-tableaux](https://academie.pollinea.app/outils/masquage-tableaux) |
| **OT06** | [`src/apa-number-guard.ts`](./src/apa-number-guard.ts) | APA 7 statistical checks (`p = 0.000`, `|r| > 1`, missing `df`, leading zeros) + prose-vs-table ghost-number & digit-transposition auditing | [academie.pollinea.app/outils/verificateur-apa-nombres](https://academie.pollinea.app/outils/verificateur-apa-nombres) |
| **OT07** | [`src/transcript-segmenter.ts`](./src/transcript-segmenter.ts) | Whisper `.vtt`/`.srt` and speaker-turn parser, stable `ENT01_T001` IDs, entity masking (names, orgs, places, emails, phones, dates, custom terms), local correspondence key | [academie.pollinea.app/outils/segmenteur-verbatim](https://academie.pollinea.app/outils/segmenteur-verbatim) |
| **OT08** | [`src/dmp-builder.ts`](./src/dmp-builder.ts) | 7-section Alliance / Tri-Agency / FRQ Data Management Plan generator distinguishing **OSF Registries** (preregistration) from **Borealis / Dataverse / Zenodo** (data deposit), Web Crypto SHA-256 checksums, zero-dep OOXML `.docx` generator | [academie.pollinea.app/outils/assistant-pgd](https://academie.pollinea.app/outils/assistant-pgd) |
| **OT09** | [`src/grant-matrix.ts`](./src/grant-matrix.ts) | Deterministic 5-pillar grant alignment pre-audit (Gaps → Objectives → Methods → Timeline → Budget), empty-pillar guard, ceiling overflow & HQP/PHQ checks, `.csv`/`.md`/`.json` export | [academie.pollinea.app/outils/matrice-subvention](https://academie.pollinea.app/outils/matrice-subvention) |
| *Shared* | [`src/browser-docx.ts`](./src/browser-docx.ts) | Zero-dependency browser `.docx` plain-text extractor using standard `DecompressionStream("deflate-raw")` | Used by OT02, OT06, OT07 |

---

## Quick Start & Verification

Requires **Node.js 22.18+ or 24+** (native TypeScript execution via `node:test`).

```bash
git clone https://github.com/pollinea/pollinea-research-tools.git
cd pollinea-research-tools

# Run the entire automated test suite (no install required on Node 22.18+ / 24)
npm test

# Install devDependencies (TypeScript + Node types) and run strict typechecking
npm install
npm run typecheck
```

### Example Usage (Node.js 24 / Browser Bundler)

```ts
import {
  computeKrippendorffAlpha,
  runVerbatimAudit,
  runGrantPreAudit,
  DEMO_PROJECT_ALIGNED,
} from "./src/index.ts";

// OT03 — Krippendorff's Alpha with missing ratings
const { alpha } = computeKrippendorffAlpha(
  [
    ["1", "1", null, "1"],
    ["2", "2", "3", "2"],
    ["3", "3", "3", "3"],
  ],
  "ordinal"
);
console.log("Krippendorff alpha (ordinal):", alpha.toFixed(3));

// OT09 — Deterministic grant alignment pre-audit
const audit = runGrantPreAudit(DEMO_PROJECT_ALIGNED.en);
console.log(audit.readiness, audit.alignmentScore); // "aligned", 100
```

---

## Companion Open-Source Lab Stacks

For workflows requiring local audio transcription, deep NER, local LLMs, or full systematic-review pipelines, explore the companion repositories under [`github.com/pollinea`](https://github.com/pollinea):

- [`pollinea/offline-qualitative-station`](https://github.com/pollinea/offline-qualitative-station) — Air-gapped WhisperX + Presidio FR-CA/EN + encrypted vault + `.qdpx` & SHA-256 IRB audit log.
- [`pollinea/sovereign-zotero-rag`](https://github.com/pollinea/sovereign-zotero-rag) — Local Zotero + Docling + Qdrant + Ollama + Open WebUI with strict page-level citations.
- [`pollinea/local-prisma-kit`](https://github.com/pollinea/local-prisma-kit) — Offline systematic review & meta-analysis kit (ASReview + Docling + Ollama + R `metafor`).

---

## Citation & License

- **License:** [MIT](./LICENSE) — Copyright © 2026 Pollinea / Benoit Plante.
- **Citation:** See [`CITATION.cff`](./CITATION.cff) (Zenodo / GitHub citation ready).
