import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  generateDisclosureText,
  type DisclosureConfig,
} from "../src/ai-disclosure.ts";

describe("OT04 — AI Transparency Statement Generator", () => {
  const baseConfig: DisclosureConfig = {
    deliverable: "article",
    framework: "icmje",
    tone: "concise",
    noAiUsed: false,
    tasks: ["language-revision", "code-debugging"],
    toolsList: ["Ollama (local)", "LanguageTool"],
    customTools: "Llama 3.3 70B",
    periodOrVersion: "Q1 2026",
    safeguards: ["no-sensitive-cloud", "references-verified", "human-responsibility"],
  };

  it("generates concise bilingual FR and EN disclosures with merged tools and safeguards", () => {
    const fr = generateDisclosureText(baseConfig, "fr");
    assert.ok(fr.includes("ICMJE"));
    assert.ok(fr.includes("Ollama (local), LanguageTool et Llama 3.3 70B (Q1 2026)"));
    assert.ok(fr.includes("Aucune donnée brute de participant"));
    assert.ok(fr.includes("aucun outil d'IA n'est crédité à titre d'auteur"));

    const en = generateDisclosureText(baseConfig, "en");
    assert.ok(en.includes("International Committee of Medical Journal Editors (ICMJE)"));
    assert.ok(en.includes("Ollama (local), LanguageTool and Llama 3.3 70B (Q1 2026)"));
    assert.ok(en.includes("No raw participant data"));
    assert.ok(en.includes("no AI tool is listed as an author"));
  });

  it("generates structured detailed Markdown disclosures for ethics / Canadian funders", () => {
    const detailed = generateDisclosureText(
      {
        ...baseConfig,
        deliverable: "ethics",
        framework: "canadian-funders",
        tone: "detailed",
      },
      "fr"
    );

    assert.ok(
      detailed.startsWith("### Déclaration de transparence sur l'usage de l'intelligence artificielle")
    );
    assert.ok(detailed.includes("FRQ et trois organismes fédéraux"));
    assert.ok(detailed.includes("ce protocole de recherche"));
    assert.ok(detailed.includes("**Contrôles humains et garde-fous de confidentialité :**"));
  });

  it("supports explicit no-AI mode in both FR and EN without mentioning listed tools", () => {
    const noAiConfig: DisclosureConfig = {
      ...baseConfig,
      deliverable: "grant",
      framework: "cope",
      noAiUsed: true,
    };

    const fr = generateDisclosureText(noAiConfig, "fr");
    assert.ok(fr.includes("aucun outil d'intelligence artificielle générative n'a été utilisé"));
    assert.ok(fr.includes("cette demande de financement"));
    assert.ok(!fr.includes("Ollama"));

    const en = generateDisclosureText(noAiConfig, "en");
    assert.ok(en.includes("no generative artificial intelligence tools were used"));
    assert.ok(en.includes("this grant proposal"));
    assert.ok(!en.includes("Ollama"));
  });
});
