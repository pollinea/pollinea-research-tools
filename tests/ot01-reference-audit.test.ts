import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cleanDoi,
  extractDoi,
  parseReferencesInput,
  titleSimilarity,
  normalizeOrcid,
  buildAuditCsv,
  buildAuditMarkdown,
  buildCleanBibtex,
  DEMO_BIBTEX,
  DEMO_REFERENCES_TEXT,
  DEMO_ORCID,
  type ReferenceAuditResult,
} from "../src/reference-audit.ts";

describe("OT01 — Reference, DOI & Retraction Audit Engine", () => {
  it("cleans DOIs while preserving balanced parentheses inside DOIs", () => {
    assert.equal(
      cleanDoi("https://doi.org/10.1016/S0140-6736(97)11096-0"),
      "10.1016/S0140-6736(97)11096-0"
    );
    assert.equal(
      cleanDoi("http://dx.doi.org/10.1016/S0140-6736(97)11096-0."),
      "10.1016/S0140-6736(97)11096-0"
    );
    assert.equal(
      cleanDoi("doi: 10.1016/S0140-6736(97)11096-0);"),
      "10.1016/S0140-6736(97)11096-0"
    );
    assert.equal(
      cleanDoi("https://doi.org/10.1371/journal.pmed.0020124,"),
      "10.1371/journal.pmed.0020124"
    );
  });

  it("extracts DOIs from bibliographic lines including parenthesized DOIs", () => {
    const line =
      "2. Wakefield, A. J., et al. (1998). The Lancet, 351(9103), 637-641. (https://doi.org/10.1016/S0140-6736(97)11096-0).";
    assert.equal(extractDoi(line), "10.1016/S0140-6736(97)11096-0");
    assert.equal(
      extractDoi("Tremblay, M. (2024). Article without any persistent identifier."),
      undefined
    );
  });

  it("parses BibTeX entries with citeKeys, DOIs, years, and authors", () => {
    const parsed = parseReferencesInput(DEMO_BIBTEX);
    assert.equal(parsed.length, 4);
    assert.equal(parsed[0].sourceFormat, "bibtex");
    assert.equal(parsed[0].citeKey, "ioannidis2005false");
    assert.equal(parsed[0].year, 2005);
    assert.equal(parsed[0].firstAuthor, "Ioannidis");
    assert.equal(parsed[0].doi, undefined);

    assert.equal(parsed[1].citeKey, "cohen1960kappa");
    assert.equal(parsed[1].doi, "10.1177/001316446002000104");

    assert.equal(parsed[2].citeKey, "wakefield1998retracted");
    assert.equal(parsed[2].doi, "10.1016/S0140-6736(97)11096-0");
    assert.equal(parsed[2].year, 1998);
  });

  it("parses plain-text reference lists (FR/EN) with and without DOIs", () => {
    const parsed = parseReferencesInput(DEMO_REFERENCES_TEXT.fr);
    assert.equal(parsed.length, 6);
    assert.equal(parsed[0].sourceFormat, "text");
    assert.equal(parsed[0].doi, "10.1371/journal.pmed.0020124");
    assert.equal(parsed[0].year, 2005);
    assert.equal(parsed[1].doi, "10.1016/S0140-6736(97)11096-0");
    assert.equal(parsed[5].doi, undefined);
    assert.equal(parsed[5].year, 2024);
  });

  it("computes accent- and subtitle-tolerant title similarity", () => {
    assert.equal(
      titleSimilarity(
        "Why Most Published Research Findings Are False",
        "why most published research findings are false"
      ),
      1
    );
    const accented = titleSimilarity(
      "Étude longitudinale sur l'éducation numérique",
      "Etude longitudinale sur l'education numerique"
    );
    assert.ok(accented >= 0.99, `expected near-1 similarity, got ${accented}`);

    const withSubtitle = titleSimilarity(
      "Attention Is All You Need",
      "Attention Is All You Need: A Transformer Architecture Study"
    );
    assert.ok(withSubtitle >= 0.7, `expected >= 0.7 for subtitle match, got ${withSubtitle}`);

    const unrelated = titleSimilarity(
      "Quantum entanglement in superconducting qubits",
      "Qualitative thematic coding in nursing education"
    );
    assert.equal(unrelated, 0);
  });

  it("normalizes ORCID identifiers across URL, hyphenated, compact, and checksum-X forms", () => {
    assert.equal(normalizeOrcid(DEMO_ORCID), "0000-0001-6797-5476");
    assert.equal(
      normalizeOrcid("https://orcid.org/0000-0001-6797-5476"),
      "0000-0001-6797-5476"
    );
    assert.equal(
      normalizeOrcid("0000 0002 1825 009x"),
      "0000-0002-1825-009X"
    );
    assert.equal(normalizeOrcid("0000-0001-123"), null);
    assert.equal(normalizeOrcid("not-an-orcid"), null);
  });

  it("generates deterministic CSV, Markdown, and clean BibTeX exports", () => {
    const sampleResults: ReferenceAuditResult[] = [
      {
        input: {
          index: 1,
          raw: "Ioannidis, J. P. A. (2005). Why Most Published Research Findings Are False.",
          sourceFormat: "text",
          year: 2005,
          firstAuthor: "Ioannidis",
          title: "Why Most Published Research Findings Are False",
        },
        status: "verified",
        confidence: 98,
        reasons: ["DOI resolved and verified (OpenAlex + Crossref)."],
        official: {
          source: "both",
          doi: "10.1371/journal.pmed.0020124",
          title: "Why Most Published Research Findings Are False",
          year: 2005,
          authors: ["John P. A. Ioannidis"],
          venue: "PLoS Medicine",
          citedByCount: 12000,
          isRetracted: false,
          isOpenAccess: true,
        },
      },
      {
        input: {
          index: 2,
          raw: "Wakefield et al. (1998).",
          sourceFormat: "text",
          doi: "10.1016/S0140-6736(97)11096-0",
          year: 1998,
        },
        status: "retracted",
        confidence: 99,
        reasons: ["Flagged as RETRACTED."],
        official: {
          source: "both",
          doi: "10.1016/S0140-6736(97)11096-0",
          title: "RETRACTED: Ileal-lymphoid-nodular hyperplasia...",
          year: 1998,
          authors: ["A. J. Wakefield"],
          isRetracted: true,
        },
      },
    ];

    const csv = buildAuditCsv(sampleResults, "en");
    assert.ok(csv.startsWith("\uFEFF"));
    assert.ok(csv.includes("10.1371/journal.pmed.0020124"));

    const md = buildAuditMarkdown(sampleResults, "fr");
    assert.ok(md.includes("# Rapport d'audit bibliographique"));
    assert.ok(md.includes("`retracted`"));

    const cleanBib = buildCleanBibtex(sampleResults);
    assert.ok(cleanBib.includes("10.1371/journal.pmed.0020124"));
    assert.ok(!cleanBib.includes("10.1016/S0140-6736(97)11096-0"));
  });
});
