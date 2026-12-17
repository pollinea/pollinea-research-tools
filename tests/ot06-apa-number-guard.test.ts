import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  runApaNumberAudit,
  parseSourceTable,
  buildApaHighlightedSegments,
  buildApaMarkdownReport,
  buildApaCsvReport,
  DEMO_APA_SCENARIO,
} from "../src/apa-number-guard.ts";

describe("OT06 — APA 7 & Numerical Consistency Guard", () => {
  it("flags p = 0.000, |r| > 1, missing df, and digit transpositions on EN demo scenario", () => {
    const scenario = DEMO_APA_SCENARIO.en;
    const report = runApaNumberAudit(scenario.prose, scenario.sourceTable, {
      tolerance: 0.01,
      enforceNoLeadingZero: true,
      checkStandaloneNumbers: false,
    });

    const codes = new Set(report.issues.map((i) => i.code));
    assert.ok(codes.has("P_EXACT_ZERO"), "should flag p = 0.000");
    assert.ok(codes.has("R_OUT_OF_BOUNDS"), "should flag r = 1.12");
    assert.ok(codes.has("MISSING_DF"), "should flag F = 6.84 without df");
    assert.ok(codes.has("UNMATCHED_NUMBER"), "should flag ghost numbers");

    // Check digit transposition detection: M = 18.4 vs source 14.8
    const transpositionIssue = report.ghostIssues.find(
      (i) => i.excerpt.includes("18.4") && i.closestCandidate?.isTransposition
    );
    assert.ok(
      transpositionIssue,
      "should detect 18.4 as a digit transposition of 14.8 in the source table"
    );
    assert.equal(transpositionIssue.closestCandidate?.raw, "14.8");

    // Matched stats should also be recognized
    assert.ok(report.matchedNumbersCount > 0);
    assert.ok(report.unmatchedNumbersCount > 0);
  });

  it("handles French decimal commas, detects APA issues and exports reports cleanly", () => {
    const scenario = DEMO_APA_SCENARIO.fr;
    const parsedTable = parseSourceTable(scenario.sourceTable);
    assert.equal(parsedTable.format, "csv");
    assert.ok(parsedTable.entries.length > 10);

    const report = runApaNumberAudit(scenario.prose, scenario.sourceTable);
    const codes = new Set(report.issues.map((i) => i.code));
    assert.ok(codes.has("P_EXACT_ZERO"), "should flag p = 0,000");
    assert.ok(codes.has("R_OUT_OF_BOUNDS"), "should flag r = 1,12");
    assert.ok(codes.has("MISSING_DF"), "should flag F = 6,84 missing df");

    const segments = buildApaHighlightedSegments(scenario.prose, report);
    assert.equal(segments.map((s) => s.text).join(""), scenario.prose);

    const md = buildApaMarkdownReport(report, "fr");
    assert.ok(md.includes("P_EXACT_ZERO") || md.includes("APA"));
    const csv = buildApaCsvReport(report, "en");
    assert.ok(csv.startsWith("\uFEFF"));
  });

  it("flags negative correlation out of bounds (r = -1.25) and missing df on t-test", () => {
    const prose = "The correlation was r = -1.25 and the comparison gave t = 2.81, p = .006.";
    const report = runApaNumberAudit(prose, "", {
      tolerance: 0.01,
      enforceNoLeadingZero: true,
      checkStandaloneNumbers: false,
    });
    const codes = new Set(report.apaIssues.map((i) => i.code));
    assert.ok(codes.has("R_OUT_OF_BOUNDS"));
    assert.ok(codes.has("MISSING_DF"));
  });
});
