import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  extractHtmlTables,
  parseInputTables,
  detectTotalRows,
  autoDetectCountColumns,
  detectMicrodata,
  analyzeTableMasking,
  buildMaskedCsv,
  buildD130Json,
  buildMaskingAuditMarkdown,
  DEMO_JAMOVI_HTML,
  DEMO_MICRODATA_CSV,
} from "../src/table-masking.ts";

describe("OT05 — Cell Suppression (< 5) & Microdata Detector", () => {
  it("extracts jamovi HTML tables with caption, headers, and rows", () => {
    const tables = extractHtmlTables(DEMO_JAMOVI_HTML.fr);
    assert.equal(tables.length, 1);
    assert.ok(tables[0].title.includes("Tableau 1"));
    assert.deepEqual(tables[0].headers, [
      "Site clinique",
      "En présentiel",
      "Hybride",
      "À distance",
      "Total",
    ]);
    assert.equal(tables[0].rows.length, 6);
  });

  it("applies primary < 5 suppression and complementary secondary suppression to protect totals", () => {
    const parsed = parseInputTables(DEMO_JAMOVI_HTML.en);
    assert.equal(parsed.format, "html");
    const table = parsed.tables[0];
    const countCols = autoDetectCountColumns(
      table.headers,
      table.rows,
      detectTotalRows(table.rows)
    );
    assert.deepEqual(countCols, ["In-person", "Hybrid", "Remote"]);

    // Without secondary suppression, single suppressed cells in rows with totals create secondary risks
    const primaryOnly = analyzeTableMasking(table, "html", {
      threshold: 5,
      maskStyle: "threshold",
      countColumns: countCols,
      applySecondarySuppression: false,
    });
    assert.equal(primaryOnly.microdata.riskLevel, "none");
    // Cells < 5 in DEMO_JAMOVI_HTML: Monteregie Remote (3), Abitibi Hybrid (2), Abitibi Remote (4), North Shore Remote (1)
    assert.equal(primaryOnly.primarySuppressed.length, 4);
    assert.equal(primaryOnly.secondarySuppressed.length, 0);
    assert.ok(primaryOnly.unresolvedSecondaryRisks.length > 0);
    assert.equal(primaryOnly.d130Ready, false);

    // With secondary suppression enabled, complementary cells are suppressed and risks resolved
    const fullMasked = analyzeTableMasking(table, "html", {
      threshold: 5,
      maskStyle: "threshold",
      countColumns: countCols,
      applySecondarySuppression: true,
    });
    assert.equal(fullMasked.primarySuppressed.length, 4);
    assert.ok(fullMasked.secondarySuppressed.length >= 2);
    assert.equal(fullMasked.unresolvedSecondaryRisks.length, 0);
    assert.equal(fullMasked.d130Ready, true);

    // Check masked cell values
    assert.equal(fullMasked.maskedRows[1][3], "< 5");
    assert.equal(fullMasked.maskedRows[4][3], "< 5");

    // Exports work cleanly
    const csv = buildMaskedCsv(fullMasked);
    assert.ok(csv.includes("< 5"));
    const json = JSON.parse(buildD130Json(fullMasked, "en"));
    assert.equal(json.privacy_attestation.d130_ready, true);
    assert.equal(json.privacy_attestation.unresolved_secondary_risks, 0);
    // Verify sealed JSON never leaks raw originalValue of suppressed cells
    for (const cell of json.masked_cells) {
      assert.equal("originalValue" in cell, false);
    }
    const md = buildMaskingAuditMarkdown(fullMasked, "fr");
    assert.ok(md.includes("< 5"));
  });

  it("flags participant-level microdata CSV as critical risk and blocks D130 readiness", () => {
    const parsed = parseInputTables(DEMO_MICRODATA_CSV.fr);
    assert.equal(parsed.format, "csv");
    const table = parsed.tables[0];
    const assessment = detectMicrodata(table);

    assert.equal(assessment.riskLevel, "critical");
    assert.equal(assessment.isParticipantLevelLikely, true);
    const signalIds = assessment.signals.map((s) => s.id);
    assert.ok(signalIds.includes("id_column"));
    assert.ok(signalIds.includes("direct_identifiers"));
    assert.ok(signalIds.includes("raw_ages_dates"));

    const report = analyzeTableMasking(table, "csv", {
      threshold: 5,
      maskStyle: "asterisk",
      countColumns: autoDetectCountColumns(
        table.headers,
        table.rows,
        detectTotalRows(table.rows)
      ),
      applySecondarySuppression: true,
    });
    assert.equal(report.d130Ready, false);
  });
});
