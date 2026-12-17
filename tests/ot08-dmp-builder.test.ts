import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  createDefaultDmpConfig,
  getDmpSectionSummaries,
  buildStructuredDmp,
  generateDmpMarkdown,
  generateOsfRegistriesSummary,
  computeDmpSha256,
  serializeDmpConfigJson,
  parseDmpConfigJson,
  buildDmpDocxBytes,
} from "../src/dmp-builder.ts";
import { extractTextFromDocxFile } from "../src/browser-docx.ts";

describe("OT08 — Guided DMP Builder (7 Sections, OSF Registries, SHA-256 & .docx)", () => {
  it("generates all 7 Alliance / FRQ sections and distinguishes OSF Registries from Borealis/Zenodo", () => {
    const config = createDefaultDmpConfig("mixed", "fr");
    const summaries = getDmpSectionSummaries(config);
    assert.equal(summaries.length, 7);
    assert.ok(summaries.every((s) => s.complete));

    const structuredFr = buildStructuredDmp(config, "fr");
    assert.equal(structuredFr.sections.length, 7);

    const mdFr = generateDmpMarkdown(config, "fr");
    assert.ok(mdFr.includes("OSF Registries"));
    assert.ok(mdFr.includes("Borealis") || mdFr.includes("Zenodo"));
    assert.ok(!/OSF Projects/i.test(mdFr), "must never reference OSF Projects");

    const osfEn = generateOsfRegistriesSummary(config, "en");
    assert.ok(osfEn.includes("OSF Registries"));
    assert.ok(osfEn.includes("Borealis") && osfEn.includes("Zenodo"));
    assert.ok(!/OSF Projects/i.test(osfEn));
  });

  it("computes real Web Crypto SHA-256 digest matching node:crypto", async () => {
    const config = createDefaultDmpConfig("qualitative", "en");
    const canonical = generateDmpMarkdown(config, "en");

    const webCryptoHash = await computeDmpSha256(canonical);
    const nodeCryptoHash = createHash("sha256").update(canonical, "utf8").digest("hex");

    assert.match(webCryptoHash, /^[0-9a-f]{64}$/);
    assert.equal(webCryptoHash, nodeCryptoHash);

    const withHash = generateDmpMarkdown(config, "en", webCryptoHash);
    assert.ok(withHash.includes(webCryptoHash));
  });

  it("builds a valid OOXML .docx binary with ZIP magic bytes PK\\x03\\x04 readable by browser-docx", async () => {
    const config = createDefaultDmpConfig("quantitative", "en");
    const canonical = generateDmpMarkdown(config, "en");
    const sha256 = await computeDmpSha256(canonical);
    const docxBytes = buildDmpDocxBytes(config, "en", sha256);

    assert.ok(docxBytes instanceof Uint8Array);
    assert.ok(docxBytes.byteLength > 2000);

    // ZIP local file header magic bytes: PK\x03\x04
    assert.equal(docxBytes[0], 0x50);
    assert.equal(docxBytes[1], 0x4b);
    assert.equal(docxBytes[2], 0x03);
    assert.equal(docxBytes[3], 0x04);

    // Round-trip verification using browser-docx.ts
    const fakeFile = new File([docxBytes.slice()], "dmp-test.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const extractedText = await extractTextFromDocxFile(fakeFile);
    assert.ok(extractedText.includes("Data Management Plan"));
    assert.ok(extractedText.includes("OSF Registries"));
    assert.ok(extractedText.includes(sha256));
  });

  it("serializes and re-imports DMP JSON configuration cleanly", () => {
    const original = createDefaultDmpConfig("mixed", "fr");
    original.meta.title = "Étude longitudinale sur les pratiques ouvertes";
    original.dataRepository = "zenodo";

    const json = serializeDmpConfigJson(original);
    const parsed = parseDmpConfigJson(json);
    assert.equal(parsed.ok, true);
    if (parsed.ok) {
      assert.equal(parsed.config.meta.title, original.meta.title);
      assert.equal(parsed.config.dataRepository, "zenodo");
    }

    const bad = parseDmpConfigJson("{invalid json");
    assert.equal(bad.ok, false);
  });
});
