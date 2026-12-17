import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeInterviewPrefix,
  detectTranscriptFormat,
  parseTranscriptTurns,
  parseCustomTermsList,
  analyzeAndSegmentTranscript,
  buildD130Csv,
  buildMaskedMarkdown,
  buildMaskedPlainText,
  buildCorrespondenceCsv,
  buildCorrespondenceJson,
  DEMO_TRANSCRIPT_SCENARIO,
} from "../src/transcript-segmenter.ts";

describe("OT07 — Transcript Segmenter & Quick De-identifier", () => {
  it("detects and parses Whisper .vtt and .srt transcripts and merges consecutive speaker turns", () => {
    const demoFr = DEMO_TRANSCRIPT_SCENARIO.fr;
    assert.equal(detectTranscriptFormat(demoFr.text), "vtt");

    const merged = parseTranscriptTurns(demoFr.text, {
      mergeConsecutiveSameSpeaker: true,
    });
    const unmerged = parseTranscriptTurns(demoFr.text, {
      mergeConsecutiveSameSpeaker: false,
    });

    assert.equal(merged.format, "vtt");
    assert.equal(unmerged.turns.length, 8);
    assert.ok(
      merged.turns.length < unmerged.turns.length,
      "consecutive same-speaker cues should merge"
    );

    const srtSample = `1
00:00:01,000 --> 00:00:05,500
Interviewer: Welcome to our interview today.

2
00:00:06,000 --> 00:00:12,200
Participant: Thank you, I work at Montreal General Hospital and my email is jane.doe@example.org.`;

    assert.equal(detectTranscriptFormat(srtSample), "srt");
    const parsedSrt = parseTranscriptTurns(srtSample);
    assert.equal(parsedSrt.format, "srt");
    assert.equal(parsedSrt.turns.length, 2);
    assert.equal(parsedSrt.turns[0].timestamp, "00:00:01");
    assert.equal(parsedSrt.turns[1].speaker, "Participant");
  });

  it("generates stable ENT01_T001 IDs, masks detected/custom entities, and exports correspondence table", () => {
    assert.equal(sanitizeInterviewPrefix(" ent 01! "), "ENT_01");
    assert.equal(sanitizeInterviewPrefix(""), "ENT01");

    const demo = DEMO_TRANSCRIPT_SCENARIO.fr;
    const customTerms = parseCustomTermsList(demo.customTerms);
    assert.equal(customTerms.length, 2);

    const result = analyzeAndSegmentTranscript(demo.text, {
      locale: "fr",
      interviewPrefix: demo.prefix,
      mergeConsecutiveSameSpeaker: true,
      customTerms,
    });

    assert.equal(result.turns[0].segmentId, "ENT01_T001");
    assert.equal(result.turns[1].segmentId, "ENT01_T002");
    assert.ok(result.activeEntityCount >= 8);
    assert.ok(result.totalMaskedOccurrences >= 10);

    // Ensure sensitive values are masked out of all masked turns
    const allMasked = result.turns.map((t) => t.maskedText).join("\n");
    assert.ok(!allMasked.includes("sophie.lavoie@umontreal.ca"));
    assert.ok(!allMasked.includes("514-555-0192"));
    assert.ok(!allMasked.includes("H3T 1C5"));
    assert.ok(!allMasked.includes("Côte-des-Neiges"));
    assert.ok(!allMasked.includes("Nadia"));

    // Verify correspondence table captures original -> placeholder mappings
    const corrCsv = buildCorrespondenceCsv(result);
    assert.ok(corrCsv.includes("sophie.lavoie@umontreal.ca"));
    assert.ok(corrCsv.includes("[COURRIEL_01]"));

    const corrJson = JSON.parse(buildCorrespondenceJson(result, "fr"));
    assert.equal(corrJson.interview_prefix, "ENT01");
    assert.ok(Array.isArray(corrJson.entries) && corrJson.entries.length >= 8);

    // Verify D130 CSV & Markdown/Plain exports
    const d130Csv = buildD130Csv(result);
    assert.ok(d130Csv.includes("ENT01_T001"));
    assert.ok(!d130Csv.includes("sophie.lavoie@umontreal.ca"));

    const md = buildMaskedMarkdown(result, "fr");
    assert.ok(md.includes("ENT01_T001"));
    const plain = buildMaskedPlainText(result);
    assert.ok(plain.includes("ENT01_T001"));
  });
});
