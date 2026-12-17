import type { Locale } from "./i18n.ts";

export type DeliverableType =
  | "article"
  | "thesis"
  | "grant"
  | "ethics";

export type PolicyFramework =
  | "cope"
  | "icmje"
  | "apa"
  | "canadian-funders";

export type DisclosureTone = "concise" | "detailed";

export type AiTaskId =
  | "language-revision"
  | "code-debugging"
  | "literature-scoping"
  | "local-transcription"
  | "qualitative-precoding"
  | "outline-structuring";

export type SafeguardId =
  | "no-sensitive-cloud"
  | "references-verified"
  | "stats-recalculated"
  | "human-responsibility"
  | "prompts-archived";

export interface DisclosureConfig {
  deliverable: DeliverableType;
  framework: PolicyFramework;
  tone: DisclosureTone;
  noAiUsed: boolean;
  tasks: AiTaskId[];
  toolsList: string[];
  customTools: string;
  periodOrVersion: string;
  safeguards: SafeguardId[];
}

export const DELIVERABLE_OPTIONS: Array<{
  id: DeliverableType;
  label: Record<Locale, string>;
}> = [
  {
    id: "article",
    label: { fr: "Article scientifique (revue)", en: "Scientific article (journal)" },
  },
  {
    id: "thesis",
    label: { fr: "Mémoire ou thèse", en: "Master's thesis or dissertation" },
  },
  {
    id: "grant",
    label: {
      fr: "Demande de financement / subvention",
      en: "Grant / funding proposal",
    },
  },
  {
    id: "ethics",
    label: {
      fr: "Protocole comité d'éthique (CER / IRB)",
      en: "Ethics board protocol (IRB / REB)",
    },
  },
];

export const FRAMEWORK_OPTIONS: Array<{
  id: PolicyFramework;
  label: Record<Locale, string>;
  reference: Record<Locale, string>;
}> = [
  {
    id: "cope",
    label: { fr: "Général / COPE", en: "General / COPE" },
    reference: {
      fr: "les principes de transparence du Committee on Publication Ethics (COPE)",
      en: "the Committee on Publication Ethics (COPE) transparency guidelines",
    },
  },
  {
    id: "icmje",
    label: { fr: "Biomédical & santé / ICMJE", en: "Biomedical & Health / ICMJE" },
    reference: {
      fr: "les recommandations de l'International Committee of Medical Journal Editors (ICMJE)",
      en: "the International Committee of Medical Journal Editors (ICMJE) recommendations",
    },
  },
  {
    id: "apa",
    label: { fr: "Psychologie & SHS / APA", en: "Psychology & Social Sciences / APA" },
    reference: {
      fr: "les directives éditoriales de l'American Psychological Association (APA)",
      en: "the American Psychological Association (APA) editorial guidelines",
    },
  },
  {
    id: "canadian-funders",
    label: {
      fr: "Organismes canadiens (FRQ / CRSH / IRSC)",
      en: "Canadian Agencies (FRQ / SSHRC / CIHR)",
    },
    reference: {
      fr: "les orientations sur l'utilisation responsable de l'IA des organismes subventionnaires (FRQ et trois organismes fédéraux)",
      en: "Canadian funding agency guidance on responsible AI use (FRQ and Tri-Agency)",
    },
  },
];

export const AI_TASK_OPTIONS: Array<{
  id: AiTaskId;
  label: Record<Locale, string>;
  phrase: Record<Locale, string>;
}> = [
  {
    id: "language-revision",
    label: {
      fr: "Révision linguistique, clarté ou traduction (sans changer le fond)",
      en: "Language editing, clarity, or translation (meaning unchanged)",
    },
    phrase: {
      fr: "la révision linguistique et l'amélioration de la clarté rédactionnelle sans modification du contenu scientifique",
      en: "language editing and stylistic clarity improvements without altering scientific meaning",
    },
  },
  {
    id: "code-debugging",
    label: {
      fr: "Aide au débogage ou à la documentation de scripts (Python / R)",
      en: "Debugging or documenting statistical code (Python / R)",
    },
    phrase: {
      fr: "le débogage et la documentation de scripts d'analyse statistique (exécutés et vérifiés indépendamment en local)",
      en: "debugging and documenting statistical analysis scripts (executed and verified independently locally)",
    },
  },
  {
    id: "literature-scoping",
    label: {
      fr: "Exploration initiale de littérature (vérification manuelle des DOI)",
      en: "Initial literature scoping (manual DOI verification)",
    },
    phrase: {
      fr: "le repérage exploratoire de mots-clés et l'organisation préliminaire de la recension documentaire",
      en: "exploratory keyword scoping and preliminary organization of the literature search",
    },
  },
  {
    id: "local-transcription",
    label: {
      fr: "Transcription audio 100 % locale hors ligne (ex. Whisper)",
      en: "100% offline local audio transcription (e.g. Whisper)",
    },
    phrase: {
      fr: "la transcription audio exécutée entièrement hors ligne sur un poste local chiffré, suivie d'une relecture humaine intégrale",
      en: "audio transcription run fully offline on an encrypted local workstation, followed by complete human review",
    },
  },
  {
    id: "qualitative-precoding",
    label: {
      fr: "Assistance au repérage ou pré-codage sur corpus anonymisé",
      en: "Assisted screening or pre-coding on de-identified corpora",
    },
    phrase: {
      fr: "le repérage préliminaire d'occurrences candidates sur corpus préalablement pseudonymisé, l'interprétation et la validation finale demeurant entièrement humaines",
      en: "preliminary identification of candidate segments on pre-anonymized corpora, with all interpretation and final coding decisions made by humans",
    },
  },
  {
    id: "outline-structuring",
    label: {
      fr: "Structuration exploratoire ou pré-test de clarté d'un plan",
      en: "Exploratory outlining or clarity pre-testing",
    },
    phrase: {
      fr: "la vérification de la structure logique du texte et l'identification de points de clarté à approfondir",
      en: "checking logical structure and flagging sections requiring clearer explanation",
    },
  },
];

export const SAFEGUARD_OPTIONS: Array<{
  id: SafeguardId;
  label: Record<Locale, string>;
  sentence: Record<Locale, string>;
}> = [
  {
    id: "no-sensitive-cloud",
    label: {
      fr: "Aucune donnée brute, identifiante ou confidentielle envoyée dans le cloud",
      en: "No raw, identifying, or confidential data sent to cloud services",
    },
    sentence: {
      fr: "Aucune donnée brute de participant, donnée directement identifiante ou information soumise à un embargo n'a été transmise à un service infonuagique tiers.",
      en: "No raw participant data, directly identifying information, or embargoed material was transmitted to any external cloud service.",
    },
  },
  {
    id: "references-verified",
    label: {
      fr: "100 % des références bibliographiques et DOI vérifiés manuellement",
      en: "100% of bibliographic references and DOIs manually verified",
    },
    sentence: {
      fr: "L'ensemble des références bibliographiques, des DOI et des citations textuelles a été vérifié manuellement par l'équipe à partir des publications originales.",
      en: "All bibliographic references, DOIs, and verbatim citations were independently verified against the original publications by the research team.",
    },
  },
  {
    id: "stats-recalculated",
    label: {
      fr: "Tous les chiffres et tests statistiques recalculés indépendamment",
      en: "All numbers and statistical tests independently recomputed",
    },
    sentence: {
      fr: "Tous les résultats numériques, tableaux et tests statistiques ont été produits et vérifiés de manière reproductible dans l'environnement d'analyse local.",
      en: "All numerical results, tables, and statistical tests were generated and verified reproducibly in our local analysis environment.",
    },
  },
  {
    id: "human-responsibility",
    label: {
      fr: "Relecture ligne par ligne et pleine responsabilité scientifique des auteurs",
      en: "Line-by-line review and full author scientific accountability",
    },
    sentence: {
      fr: "Chaque passage a été relu, corrigé et validé par les auteurs, qui assument l'entière responsabilité scientifique et éditoriale du contenu final ; aucun outil d'IA n'est crédité à titre d'auteur.",
      en: "Every section was reviewed, edited, and approved by the authors, who take full scientific and editorial responsibility for the final work; no AI tool is listed as an author.",
    },
  },
  {
    id: "prompts-archived",
    label: {
      fr: "Prompts et journal méthodologique archivés (OSF / Zenodo / matériel supp.)",
      en: "Prompts and methodological log archived (OSF / Zenodo / supplement)",
    },
    sentence: {
      fr: "Le périmètre d'usage et les consignes méthodologiques employées sont documentés et disponibles sur demande ou en matériel supplémentaire.",
      en: "The scope of use and methodological prompts are documented and available upon request or in the supplementary materials.",
    },
  },
];

export const TOOL_PRESETS = [
  "Ollama (local)",
  "Whisper (hors ligne)",
  "LanguageTool",
  "Pollinea",
  "Claude",
  "ChatGPT",
  "Gemini",
];

function joinList(items: string[], locale: Locale): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  const conj = locale === "en" ? " and " : " et ";
  return `${items.slice(0, -1).join(", ")}${conj}${items[items.length - 1]}`;
}

export function generateDisclosureText(
  config: DisclosureConfig,
  locale: Locale
): string {
  const isEn = locale === "en";
  const fw = FRAMEWORK_OPTIONS.find((f) => f.id === config.framework)!;

  const deliverableNoun: Record<DeliverableType, Record<Locale, string>> = {
    article: { fr: "cet article", en: "this manuscript" },
    thesis: { fr: "ce mémoire / cette thèse", en: "this thesis" },
    grant: { fr: "cette demande de financement", en: "this grant proposal" },
    ethics: { fr: "ce protocole de recherche", en: "this research protocol" },
  };

  if (config.noAiUsed) {
    if (isEn) {
      return `In accordance with ${fw.reference.en}, the authors declare that no generative artificial intelligence tools were used in the conception, data analysis, interpretation, or writing of ${deliverableNoun[config.deliverable].en}. All bibliographic verification, statistical computations, and drafting were carried out directly by the research team.`;
    }
    return `Conformément aux recommandations visant la transparence (${fw.reference.fr}), les auteurs déclarent qu'aucun outil d'intelligence artificielle générative n'a été utilisé pour la conception, l'analyse des données, l'interprétation ou la rédaction de ${deliverableNoun[config.deliverable].fr}. L'ensemble des analyses, vérifications bibliographiques et travaux de rédaction a été réalisé directement par l'équipe de recherche.`;
  }

  const allTools = [
    ...config.toolsList,
    ...config.customTools
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  ];
  const toolsPhrase =
    allTools.length > 0
      ? joinList(allTools, locale)
      : isEn
        ? "[specify tool name and version]"
        : "[préciser le nom et la version de l'outil]";
  const versionSuffix = config.periodOrVersion.trim()
    ? ` (${config.periodOrVersion.trim()})`
    : "";

  const selectedTasks = AI_TASK_OPTIONS.filter((t) =>
    config.tasks.includes(t.id)
  );
  const taskPhrases = selectedTasks.map((t) => t.phrase[locale]);
  const selectedSafeguards = SAFEGUARD_OPTIONS.filter((s) =>
    config.safeguards.includes(s.id)
  );

  if (config.tone === "concise") {
    const intro = isEn
      ? `In accordance with ${fw.reference.en}, during the preparation of ${deliverableNoun[config.deliverable].en}, the authors used ${toolsPhrase}${versionSuffix} strictly for ${
          taskPhrases.length > 0
            ? joinList(taskPhrases, "en")
            : "[specify bounded scope of assistance]"
        }.`
      : `Conformément à la transparence méthodologique (${fw.reference.fr}), dans le cadre de la préparation de ${deliverableNoun[config.deliverable].fr}, les auteurs ont recouru à ${toolsPhrase}${versionSuffix} de façon strictement bornée pour ${
          taskPhrases.length > 0
            ? joinList(taskPhrases, "fr")
            : "[préciser le périmètre exact de l'assistance]"
        }.`;

    const safeguardsText = selectedSafeguards
      .map((s) => s.sentence[locale])
      .join(" ");

    return [intro, safeguardsText].filter(Boolean).join(" ");
  }

  // Detailed structured format (ideal for IRB / thesis / supplement)
  const heading = isEn
    ? `### Statement on the Use of Artificial Intelligence`
    : `### Déclaration de transparence sur l'usage de l'intelligence artificielle`;

  const lines: string[] = [
    heading,
    "",
    isEn
      ? `In line with ${fw.reference.en}, the following disclosures document the bounded use of AI-assisted tools during ${deliverableNoun[config.deliverable].en}:`
      : `Conformément aux standards de transparence (${fw.reference.fr}), les éléments ci-dessous documentent le périmètre borné de recours à l'assistance par IA dans ${deliverableNoun[config.deliverable].fr} :`,
    "",
    isEn
      ? `- **Tools and versions:** ${toolsPhrase}${versionSuffix}`
      : `- **Outils et versions :** ${toolsPhrase}${versionSuffix}`,
    isEn
      ? `- **Bounded tasks assisted:** ${
          taskPhrases.length > 0
            ? joinList(taskPhrases, "en")
            : "[specify bounded tasks]"
        }`
      : `- **Tâches strictement bornées :** ${
          taskPhrases.length > 0
            ? joinList(taskPhrases, "fr")
            : "[préciser les tâches]"
        }`,
  ];

  if (selectedSafeguards.length > 0) {
    lines.push(
      "",
      isEn
        ? "**Human oversight and data safeguards:**"
        : "**Contrôles humains et garde-fous de confidentialité :**"
    );
    for (const s of selectedSafeguards) {
      lines.push(`- ${s.sentence[locale]}`);
    }
  }

  return lines.join("\n");
}
