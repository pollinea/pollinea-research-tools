import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createEmptyGrantProject,
  runGrantPreAudit,
  buildGrantMatrixCsv,
  buildGrantMatrixMarkdown,
  serializeGrantProjectJson,
  parseGrantProjectJson,
  DEMO_PROJECT_DEFECTS,
  DEMO_PROJECT_ALIGNED,
} from "../src/grant-matrix.ts";

describe("OT09 — Grant Alignment Matrix & Deterministic Pre-Audit (0 AI)", () => {
  it("never reports a favorable alignment when any mandatory pillar is empty", () => {
    const empty = createEmptyGrantProject("frqsc-releve");
    const emptyReport = runGrantPreAudit(empty);

    assert.equal(emptyReport.readiness, "incomplete");
    assert.equal(emptyReport.emptyPillars.length, 5);
    assert.ok(emptyReport.errorCount >= 5);
    assert.ok(emptyReport.findings.every((f) => f.ruleCode === "EMPTY_PILLAR" || f.severity === "error" || f.severity === "warning"));
    assert.ok(emptyReport.alignmentScore < 100);

    // Removing just one pillar from an otherwise 100% aligned project must still be incomplete
    const missingBudget = {
      ...DEMO_PROJECT_ALIGNED.fr,
      budgetLines: [],
    };
    const missingReport = runGrantPreAudit(missingBudget);
    assert.equal(missingReport.readiness, "incomplete");
    assert.deepEqual(missingReport.emptyPillars, ["budget"]);
    assert.ok(
      missingReport.findings.some((f) => f.ruleCode === "EMPTY_PILLAR" && f.target === "budget")
    );
  });

  it("detects unlinked gap, objective without method, unscheduled method, orphan budget, and ceiling overflow on defect demo", () => {
    const reportFr = runGrantPreAudit(DEMO_PROJECT_DEFECTS.fr);
    assert.equal(reportFr.readiness, "blocking");
    assert.equal(reportFr.emptyPillars.length, 0);
    assert.ok(reportFr.errorCount >= 4);
    assert.ok(reportFr.ceilingDelta < 0, "defect demo should exceed budget ceiling");

    const codes = new Set(reportFr.findings.map((f) => f.ruleCode));
    assert.ok(codes.has("UNLINKED_GAP"), "should flag unlinked knowledge gap");
    assert.ok(codes.has("OBJECTIVE_NO_METHOD"), "should flag objective without method");
    assert.ok(codes.has("METHOD_NO_TIMELINE"), "should flag method without timeline deliverable");
    assert.ok(codes.has("ORPHAN_BUDGET"), "should flag orphan budget line");
    assert.ok(codes.has("BUDGET_OVER_CEILING"), "should flag budget ceiling overflow");

    const reportEn = runGrantPreAudit(DEMO_PROJECT_DEFECTS.en);
    assert.equal(reportEn.readiness, "blocking");
    assert.ok(reportEn.ceilingDelta < 0);
  });

  it("scores 100% aligned with zero defects on aligned FR and EN demos", () => {
    for (const locale of ["fr", "en"] as const) {
      const project = DEMO_PROJECT_ALIGNED[locale];
      const report = runGrantPreAudit(project);

      assert.equal(report.readiness, "aligned", `expected aligned for ${locale}`);
      assert.equal(report.alignmentScore, 100, `expected score 100 for ${locale}`);
      assert.equal(report.errorCount, 0);
      assert.equal(report.warningCount, 0);
      assert.equal(report.emptyPillars.length, 0);
      assert.ok(report.ceilingDelta >= 0);
      assert.ok(report.phqAmount > 0);
    }
  });

  it("exports CSV, Markdown, and round-trips JSON envelope cleanly", () => {
    const project = DEMO_PROJECT_ALIGNED.fr;
    const report = runGrantPreAudit(project);

    const csv = buildGrantMatrixCsv(project, report, "fr");
    assert.ok(csv.startsWith("\uFEFF"));
    assert.ok(csv.includes("L1"));

    const md = buildGrantMatrixMarkdown(project, report, "en");
    assert.ok(md.includes("100"));

    const serialized = serializeGrantProjectJson(project);
    const parsed = parseGrantProjectJson(serialized);
    assert.equal(parsed.ok, true);
    if (parsed.ok) {
      assert.equal(parsed.project.projectTitle, project.projectTitle);
      assert.equal(parsed.project.gaps.length, project.gaps.length);
      assert.equal(parsed.project.budgetLines.length, project.budgetLines.length);
    }
  });
});
