/**
 * pollinea-research-tools
 *
 * Pure TypeScript, zero-runtime-dependency browser engines for academic research
 * (OT01–OT09) developed by Pollinea Académie.
 *
 * License: MIT
 */

export type { Locale } from "./i18n.ts";

// Shared zero-dependency browser .docx extractor
export * from "./browser-docx.ts";

// OT01 — Batch Reference, DOI & Retraction Checker (OpenAlex & Crossref)
export * from "./reference-audit.ts";

// OT02 — Verbatim Overlap Checker (12-Word Guard)
export * from "./verbatim-guard.ts";

// OT03 — Inter-Rater Reliability (Cohen's Kappa & Krippendorff's Alpha)
export * from "./inter-rater.ts";

// OT04 — AI Transparency Statement Generator (COPE, ICMJE, APA, Canadian Funders)
export * from "./ai-disclosure.ts";

// OT05 — Cell Suppression (< 5) & Microdata Detector (jamovi / JASP / CSV)
export * from "./table-masking.ts";

// OT06 — APA 7 & Numerical Consistency Checker (Ghost Numbers & Transpositions)
export * from "./apa-number-guard.ts";

// OT07 — Single-Transcript Segmenter & Quick De-identifier (VTT / SRT / TXT / DOCX)
export * from "./transcript-segmenter.ts";

// OT08 — Guided DMP Builder (7 Alliance / FRQ Sections, OSF Registries, SHA-256, .docx)
export * from "./dmp-builder.ts";

// OT09 — Grant Alignment Matrix & Deterministic Pre-Audit (0 AI)
export * from "./grant-matrix.ts";
