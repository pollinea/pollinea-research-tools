import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  runVerbatimAudit,
  buildHighlightedSegments,
  buildVerbatimMarkdownReport,
  buildVerbatimCsvReport,
  DEMO_VERBATIM_SCENARIO,
} from "../src/verbatim-guard.ts";

describe("OT02 — Verbatim Overlap Guard (12-Word Engine)", () => {
  it("flags unquoted 12+ word overlaps while excluding guillemet-quoted citations (FR demo)", () => {
    const scenario = DEMO_VERBATIM_SCENARIO.fr;
    const report = runVerbatimAudit(scenario.draft, scenario.sources, {
      threshold: 12,
      ignoreQuoted: true,
    });

    assert.equal(report.threshold, 12);
    assert.equal(report.flaggedMatches.length, 2);
    assert.equal(report.quotedMatches.length, 1);
    assert.ok(report.longestUnquotedWords >= 12);
    assert.ok(report.unquotedOverlapPercent > 0);
    assert.equal(report.quotedMatches[0].insideQuotes, true);
  });

  it("flags quoted passages as well when ignoreQuoted is false (EN demo)", () => {
    const scenario = DEMO_VERBATIM_SCENARIO.en;
    const withIgnore = runVerbatimAudit(scenario.draft, scenario.sources, {
      threshold: 12,
      ignoreQuoted: true,
    });
    const withoutIgnore = runVerbatimAudit(scenario.draft, scenario.sources, {
      threshold: 12,
      ignoreQuoted: false,
    });

    assert.equal(withIgnore.flaggedMatches.length, 2);
    assert.equal(withIgnore.quotedMatches.length, 1);
    assert.equal(withoutIgnore.flaggedMatches.length, 3);
    assert.equal(withoutIgnore.quotedMatches.length, 0);
  });

  it("respects exact 11-word vs 12-word consecutive threshold boundary", () => {
    const sourceText =
      "alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu nu xi";
    const elevenWordsDraft =
      "Intro: alpha beta gamma delta epsilon zeta eta theta iota kappa lambda end.";
    const twelveWordsDraft =
      "Intro: alpha beta gamma delta epsilon zeta eta theta iota kappa lambda mu end.";

    const report11 = runVerbatimAudit(
      elevenWordsDraft,
      [{ id: "s1", label: "S1", text: sourceText }],
      { threshold: 12, ignoreQuoted: true }
    );
    const report12 = runVerbatimAudit(
      twelveWordsDraft,
      [{ id: "s1", label: "S1", text: sourceText }],
      { threshold: 12, ignoreQuoted: true }
    );

    assert.equal(report11.flaggedMatches.length, 0);
    assert.equal(report12.flaggedMatches.length, 1);
    assert.equal(report12.flaggedMatches[0].wordCount, 12);
  });

  it("reconstructs exact original text in highlighted segments and exports FR/EN reports", () => {
    const scenario = DEMO_VERBATIM_SCENARIO.en;
    const report = runVerbatimAudit(scenario.draft, scenario.sources, {
      threshold: 12,
      ignoreQuoted: true,
    });

    const segments = buildHighlightedSegments(scenario.draft, report);
    assert.equal(segments.map((s) => s.text).join(""), scenario.draft);
    assert.ok(segments.some((s) => s.kind === "flagged"));
    assert.ok(segments.some((s) => s.kind === "quoted"));

    const md = buildVerbatimMarkdownReport(report, "en");
    assert.ok(md.includes("# Verbatim Overlap Audit Report"));

    const csv = buildVerbatimCsvReport(report, "fr");
    assert.ok(csv.startsWith("\uFEFF"));
    assert.ok(csv.includes("Extrait détecté"));
  });
});
