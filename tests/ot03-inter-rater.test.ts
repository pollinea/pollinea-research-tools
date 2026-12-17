import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeCohenKappaPair,
  computeKrippendorffAlpha,
  parseTabularText,
  autoDetectColumns,
  computeInterRaterReport,
  interpretLandisKoch,
  interpretKrippendorff,
  buildInterRaterMarkdown,
  buildDisagreementsCsv,
  DEMO_CSV_TWO_RATERS,
  DEMO_CSV_THREE_RATERS,
} from "../src/inter-rater.ts";

describe("OT03 — Inter-Rater Reliability (Cohen's Kappa & Krippendorff's Alpha)", () => {
  it("computes exact Cohen's Kappa, Fleiss-Cohen-Everitt SE, and 95% CI on a textbook 2x2 table", () => {
    // Classic 2x2 table: (Yes,Yes)=20, (Yes,No)=5, (No,Yes)=10, (No,No)=15 (N=50)
    // po = 35/50 = 0.70, pe = 0.50*0.60 + 0.50*0.40 = 0.50, kappa = (0.70-0.50)/0.50 = 0.40
    // Exact asymptotic variance = 0.016128 -> SE = sqrt(0.016128) ≈ 0.12699606
    const pairs: Array<[string, string]> = [
      ...Array.from({ length: 20 }, (): [string, string] => ["Yes", "Yes"]),
      ...Array.from({ length: 5 }, (): [string, string] => ["Yes", "No"]),
      ...Array.from({ length: 10 }, (): [string, string] => ["No", "Yes"]),
      ...Array.from({ length: 15 }, (): [string, string] => ["No", "No"]),
    ];

    const res = computeCohenKappaPair("RaterA", "RaterB", pairs);
    assert.equal(res.nPairs, 50);
    assert.ok(Math.abs(res.observedAgreement - 0.7) < 1e-12);
    assert.ok(Math.abs(res.expectedAgreement - 0.5) < 1e-12);
    assert.ok(Math.abs(res.kappa - 0.4) < 1e-12);

    const expectedSe = Math.sqrt(0.016128);
    assert.ok(
      Math.abs(res.se - expectedSe) < 1e-10,
      `expected SE ${expectedSe}, got ${res.se}`
    );
    assert.ok(Math.abs(res.ciLow - (0.4 - 1.96 * expectedSe)) < 1e-10);
    assert.ok(Math.abs(res.ciHigh - (0.4 + 1.96 * expectedSe)) < 1e-10);
  });

  it("handles perfect agreement (kappa = 1.0)", () => {
    const pairs: Array<[string, string]> = [
      ["A", "A"],
      ["B", "B"],
      ["C", "C"],
      ["A", "A"],
    ];
    const res = computeCohenKappaPair("R1", "R2", pairs);
    assert.equal(res.kappa, 1);
    assert.equal(res.observedAgreement, 1);
  });

  it("matches Krippendorff (2011) canonical 4-observer benchmark with missing values (nominal & ordinal)", () => {
    // Canonical 4-observer, 12-unit dataset from Krippendorff (2011),
    // "Computing Krippendorff's Alpha-Reliability" (Unit 12 has only 1 rating and is excluded; 11 pairable units, n = 40 values).
    const canonicalUnits: Array<Array<string | null>> = [
      ["1", "1", null, "1"],
      ["2", "2", "3", "2"],
      ["3", "3", "3", "3"],
      ["3", "3", "3", "3"],
      ["2", "2", "2", "2"],
      ["1", "2", "3", "4"],
      ["4", "4", "4", "4"],
      ["1", "1", "2", "1"],
      ["2", "2", "2", "2"],
      [null, "5", "5", "5"],
      [null, null, "1", "1"],
      [null, "3", null, null],
    ];

    const nominal = computeKrippendorffAlpha(canonicalUnits, "nominal");
    assert.equal(nominal.pairableUnits, 11);
    assert.deepEqual(nominal.categories, ["1", "2", "3", "4", "5"]);
    // Krippendorff (2011) exact nominal alpha = 0.7434210526...
    assert.ok(
      Math.abs(nominal.alpha - 0.743421052631579) < 1e-6,
      `expected nominal alpha ≈ 0.743421, got ${nominal.alpha}`
    );

    const ordinal = computeKrippendorffAlpha(canonicalUnits, "ordinal");
    assert.equal(ordinal.pairableUnits, 11);
    // Krippendorff (2011) exact ordinal alpha ≈ 0.8153
    assert.ok(
      Math.abs(ordinal.alpha - 0.8153) < 5e-4,
      `expected ordinal alpha ≈ 0.8153, got ${ordinal.alpha}`
    );
    assert.ok(ordinal.alpha > nominal.alpha);
  });

  it("parses semicolon & comma CSV demos and computes full reports with disagreements", () => {
    const table2 = parseTabularText(DEMO_CSV_TWO_RATERS.fr);
    assert.equal(table2.delimiter, ";");
    const detected2 = autoDetectColumns(table2.headers);
    assert.equal(detected2.idCol, "segment_id");
    assert.equal(detected2.verbatimCol, "verbatim");
    assert.deepEqual(detected2.raterCols, ["codeur_A", "codeur_B"]);

    const report2 = computeInterRaterReport(table2, {
      ...detected2,
      level: "nominal",
    });
    assert.ok(report2 !== null);
    assert.equal(report2.totalRows, 20);
    assert.equal(report2.pairableUnits, 20);
    assert.equal(report2.disagreements.length, 4);
    assert.equal(report2.exactAllRatersAgreement, 0.8);
    assert.ok(report2.cohenKappa && report2.cohenKappa.kappa > 0.7);
    assert.equal(interpretLandisKoch(report2.cohenKappa.kappa, "en").tone, "good");

    const table3 = parseTabularText(DEMO_CSV_THREE_RATERS.en);
    const detected3 = autoDetectColumns(table3.headers);
    assert.deepEqual(detected3.raterCols, ["rater_1", "rater_2", "rater_3"]);

    const report3Ord = computeInterRaterReport(table3, {
      ...detected3,
      level: "ordinal",
    });
    const report3Nom = computeInterRaterReport(table3, {
      ...detected3,
      level: "nominal",
    });
    assert.ok(report3Ord && report3Nom);
    assert.equal(report3Ord.pairwiseKappas.length, 3);
    assert.ok(report3Ord.krippendorffAlpha > report3Nom.krippendorffAlpha);
    assert.equal(interpretKrippendorff(0.85, "fr").tone, "good");

    const md = buildInterRaterMarkdown(report2, { 2: "Gouvernance_ethique" }, "fr");
    assert.ok(md.includes("# Rapport d'accord inter-juges"));
    const csv = buildDisagreementsCsv(report2, { 2: "Gouvernance_ethique" }, "en");
    assert.ok(csv.startsWith("\uFEFF"));
    assert.ok(csv.includes("Arbitrated_Code"));
  });
});
