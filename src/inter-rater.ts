import type { Locale } from "./i18n.ts";

export type MeasurementLevel = "nominal" | "ordinal";

export interface ParsedTable {
  headers: string[];
  rows: string[][];
  delimiter: string;
}

export interface CohenKappaResult {
  raterA: string;
  raterB: string;
  nPairs: number;
  observedAgreement: number; // 0..1
  expectedAgreement: number; // 0..1
  kappa: number;
  se: number;
  ciLow: number;
  ciHigh: number;
}

export interface ConfusionPair {
  labelA: string;
  labelB: string;
  count: number;
}

export interface DisagreementUnit {
  rowIndex: number;
  unitId: string;
  verbatim?: string;
  ratings: Record<string, string | null>;
  distinctLabels: string[];
}

export interface InterRaterReport {
  level: MeasurementLevel;
  raterColumns: string[];
  categories: string[];
  totalRows: number;
  pairableUnits: number;
  exactAllRatersAgreement: number; // 0..1 across units with >=2 ratings
  krippendorffAlpha: number;
  cohenKappa?: CohenKappaResult; // populated when >= 2 raters (primary first two)
  pairwiseKappas: CohenKappaResult[];
  confusionMatrix?: {
    raterA: string;
    raterB: string;
    labels: string[];
    counts: number[][];
  };
  topConfusions: ConfusionPair[];
  disagreements: DisagreementUnit[];
}

export const DEMO_CSV_TWO_RATERS: Record<Locale, string> = {
  fr: `segment_id;verbatim;codeur_A;codeur_B
ENT01_S01;"Je passe au moins deux heures par semaine à reformuler mes courriels administratifs.";Charge_travail;Charge_travail
ENT01_S02;"Notre équipe ne sait pas encore ce que le comité d'éthique autorise vraiment avec l'IA.";Gouvernance_ethique;Gouvernance_ethique
ENT01_S03;"Sans formation pratique, j'ai peur de faire une erreur de confidentialité sur nos entrevues.";Besoin_formation;Gouvernance_ethique
ENT01_S04;"L'outil local m'a fait gagner une demi-journée sur le nettoyage des transcriptions.";Gain_temps;Gain_temps
ENT01_S05;"Les doctorants utilisent déjà plusieurs comptes gratuits sans règle commune dans le labo.";Gouvernance_ethique;Gouvernance_ethique
ENT01_S06;"J'aimerais un atelier court de 90 minutes avec de vrais exemples en sciences sociales.";Besoin_formation;Besoin_formation
ENT02_S01;"Vérifier chaque référence générée prend parfois autant de temps que de chercher soi-même.";Charge_travail;Fiabilite_doute
ENT02_S02;"Le modèle a inventé deux articles qui avaient l'air totalement crédibles au premier coup d'œil.";Fiabilite_doute;Fiabilite_doute
ENT02_S03;"Sur nos données cliniques, rien ne doit quitter le poste chiffré du laboratoire.";Gouvernance_ethique;Gouvernance_ethique
ENT02_S04;"Pour structurer un premier plan de demande de subvention, ça débloque vite la page blanche.";Gain_temps;Gain_temps
ENT02_S05;"Le manque de temps pour tester les nouveaux outils crée une vraie fatigue numérique.";Charge_travail;Charge_travail
ENT02_S06;"Je ne sais pas comment évaluer si un résumé IA a gommé une nuance méthodologique.";Fiabilite_doute;Besoin_formation
ENT03_S01;"Nous avons adopté une charte d'une page qui rassure tout le monde dès le jour un.";Gouvernance_ethique;Gouvernance_ethique
ENT03_S02;"La traduction préliminaire des verbatims en anglais est devenue beaucoup plus fluide.";Gain_temps;Gain_temps
ENT03_S03;"Deux collègues refusent d'y toucher tant que les règles des revues restent floues.";Gouvernance_ethique;Gouvernance_ethique
ENT03_S04;"J'ai dû corriger trois chiffres erronés que l'assistant avait recopiés de travers.";Fiabilite_doute;Fiabilite_doute
ENT03_S05;"Apprendre à écrire un livre de codes précis nous aide aussi hors IA.";Besoin_formation;Besoin_formation
ENT03_S06;"La coordination entre trois universités complique le partage d'un serveur local.";Charge_travail;Gouvernance_ethique
ENT03_S07;"Pour trier 400 résumés de revue de la portée, l'aide au criblage change la donne.";Gain_temps;Gain_temps
ENT03_S08;"On ne peut pas faire confiance à un résumé sans retourner lire le tableau original.";Fiabilite_doute;Fiabilite_doute`,
  en: `segment_id,verbatim,coder_A,coder_B
INT01_S01,"I spend at least two hours every week rewriting administrative emails.",Workload,Workload
INT01_S02,"Our team still does not know what the ethics board actually permits with AI.",Ethics_governance,Ethics_governance
INT01_S03,"Without hands-on training I worry about making a confidentiality mistake on transcripts.",Training_need,Ethics_governance
INT01_S04,"Running a local transcription tool saved me half a day on cleaning interviews.",Time_saving,Time_saving
INT01_S05,"PhD students already use different free accounts without shared lab rules.",Ethics_governance,Ethics_governance
INT01_S06,"I would love a 90-minute workshop with real social science examples.",Training_need,Training_need
INT02_S01,"Checking every generated citation sometimes takes as long as searching myself.",Workload,Reliability_doubt
INT02_S02,"The model fabricated two references that looked completely legitimate at first glance.",Reliability_doubt,Reliability_doubt
INT02_S03,"For clinical data nothing is allowed to leave the encrypted lab workstation.",Ethics_governance,Ethics_governance
INT02_S04,"Drafting an initial grant outline quickly gets me past the blank page.",Time_saving,Time_saving
INT02_S05,"Having no time to evaluate new tools creates real digital fatigue.",Workload,Workload
INT02_S06,"I am unsure how to check whether an AI summary erased a methodological caveat.",Reliability_doubt,Training_need
INT03_S01,"Adopting a one-page lab charter reassured everyone from day one.",Ethics_governance,Ethics_governance
INT03_S02,"Preliminary translation of quotes became much smoother.",Time_saving,Time_saving
INT03_S03,"Two colleagues refuse to touch AI while journal rules remain unclear.",Ethics_governance,Ethics_governance
INT03_S04,"I had to fix three wrong numbers the assistant copied inaccurately.",Reliability_doubt,Reliability_doubt
INT03_S05,"Writing sharper codebook inclusion rules helped our team even without AI.",Training_need,Training_need
INT03_S06,"Coordinating across three universities makes maintaining a local server hard.",Workload,Ethics_governance
INT03_S07,"Screening 400 scoping-review abstracts is vastly faster with active learning.",Time_saving,Time_saving
INT03_S08,"You cannot trust a summary without checking the original results table.",Reliability_doubt,Reliability_doubt`,
};

export const DEMO_CSV_THREE_RATERS: Record<Locale, string> = {
  fr: `unite_id;extrait;juge_1;juge_2;juge_3
U01;"Réponse très détaillée avec preuve directe";3;3;3
U02;"Mention brève sans justification claire";1;2;1
U03;"Explication structurée mais incomplète";2;2;2
U04;"Absence d'élément méthodologique";1;1;
U05;"Analyse approfondie avec nuances explicites";3;3;2
U06;"Description factuelle intermédiaire";2;2;2
U07;"Réponse hors sujet";1;1;1
U08;"Justification méthodologique solide";3;3;3
U09;"Mention partielle d'une limite";2;;2
U10;"Argumentation complète et vérifiable";3;2;3
U11;"Formulation ambiguë";1;1;2
U12;"Réponse claire de niveau intermédiaire";2;2;2`,
  en: `unit_id,excerpt,rater_1,rater_2,rater_3
U01,"Detailed response with direct evidence",3,3,3
U02,"Brief mention without clear rationale",1,2,1
U03,"Structured but incomplete explanation",2,2,2
U04,"No methodological detail provided",1,1,
U05,"In-depth analysis with explicit caveats",3,3,2
U06,"Factual intermediate description",2,2,2
U07,"Off-topic answer",1,1,1
U08,"Solid methodological justification",3,3,3
U09,"Partial mention of a study limitation",2,,2
U10,"Complete verifiable argument",3,2,3
U11,"Ambiguous wording",1,1,2
U12,"Clear intermediate response",2,2,2`,
};

function detectDelimiter(text: string): string {
  const sampleLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 5);
  const candidates = ["\t", ";", ","];
  let bestDelim = ",";
  let bestScore = -1;

  for (const delim of candidates) {
    const counts = sampleLines.map((line) => {
      let inQ = false;
      let c = 0;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') inQ = !inQ;
        else if (!inQ && line[i] === delim) c++;
      }
      return c;
    });
    const minCount = Math.min(...counts);
    const total = counts.reduce((a, b) => a + b, 0);
    const score = minCount > 0 ? total * 2 + minCount : total;
    if (score > bestScore && total > 0) {
      bestScore = score;
      bestDelim = delim;
    }
  }
  return bestDelim;
}

export function parseTabularText(raw: string): ParsedTable {
  const cleaned = raw.replace(/^\uFEFF/, "").trim();
  if (!cleaned) return { headers: [], rows: [], delimiter: "," };

  const delimiter = detectDelimiter(cleaned);
  const records: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleaned[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && cleaned[i + 1] === "\n") i++;
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        records.push(row);
      }
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some((cell) => cell.length > 0)) {
    records.push(row);
  }

  if (records.length === 0) return { headers: [], rows: [], delimiter };

  const headers = records[0].map((h, i) => h || `Col_${i + 1}`);
  const rows = records.slice(1).map((r) => {
    const padded = [...r];
    while (padded.length < headers.length) padded.push("");
    return padded.slice(0, headers.length);
  });

  return { headers, rows, delimiter };
}

function normalizeRating(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (
    !trimmed ||
    ["na", "n/a", "null", "none", "nan", "-", "—"].includes(
      trimmed.toLowerCase()
    )
  ) {
    return null;
  }
  return trimmed;
}

export function autoDetectColumns(headers: string[]): {
  idCol: string | null;
  verbatimCol: string | null;
  raterCols: string[];
} {
  let idCol: string | null = null;
  let verbatimCol: string | null = null;
  const raterCols: string[] = [];

  for (const h of headers) {
    const low = h.toLowerCase();
    if (!idCol && /(^id$|_id$|segment|unite|unit|doc)/.test(low)) {
      idCol = h;
    } else if (
      !verbatimCol &&
      /(verbatim|texte|text|extrait|excerpt|quote|citation|passage)/.test(low)
    ) {
      verbatimCol = h;
    } else {
      raterCols.push(h);
    }
  }

  if (raterCols.length < 2 && headers.length >= 2) {
    return {
      idCol: headers.length > 2 ? headers[0] : null,
      verbatimCol: null,
      raterCols: headers.slice(headers.length > 2 ? 1 : 0),
    };
  }

  return { idCol, verbatimCol, raterCols };
}

export function computeCohenKappaPair(
  raterA: string,
  raterB: string,
  pairs: Array<[string, string]>
): CohenKappaResult {
  const n = pairs.length;
  if (n === 0) {
    return {
      raterA,
      raterB,
      nPairs: 0,
      observedAgreement: 0,
      expectedAgreement: 0,
      kappa: 0,
      se: 0,
      ciLow: 0,
      ciHigh: 0,
    };
  }

  const labelSet = new Set<string>();
  for (const [a, b] of pairs) {
    labelSet.add(a);
    labelSet.add(b);
  }
  const labels = Array.from(labelSet);
  const idxMap = new Map<string, number>();
  labels.forEach((l, i) => idxMap.set(l, i));
  const k = labels.length;

  const matrix: number[][] = Array.from({ length: k }, () =>
    new Array(k).fill(0)
  );
  for (const [a, b] of pairs) {
    matrix[idxMap.get(a)!][idxMap.get(b)!]++;
  }

  const pMat = matrix.map((r) => r.map((v) => v / n));
  const rowSums = pMat.map((r) => r.reduce((acc, v) => acc + v, 0));
  const colSums = labels.map((_, j) =>
    pMat.reduce((acc, r) => acc + r[j], 0)
  );

  let po = 0;
  let pe = 0;
  for (let i = 0; i < k; i++) {
    po += pMat[i][i];
    pe += rowSums[i] * colSums[i];
  }

  if (Math.abs(1 - pe) < 1e-12) {
    const kappa = Math.abs(1 - po) < 1e-12 ? 1 : 0;
    return {
      raterA,
      raterB,
      nPairs: n,
      observedAgreement: po,
      expectedAgreement: pe,
      kappa,
      se: 0,
      ciLow: kappa,
      ciHigh: kappa,
    };
  }

  const kappa = (po - pe) / (1 - pe);

  // Fleiss, Cohen & Everitt (1969) exact asymptotic SE for unweighted kappa
  let A = 0;
  let B = 0;
  for (let i = 0; i < k; i++) {
    const term = 1 - (rowSums[i] + colSums[i]) * (1 - kappa);
    A += pMat[i][i] * term * term;
    for (let j = 0; j < k; j++) {
      if (i !== j) {
        const s = colSums[i] + rowSums[j];
        B += pMat[i][j] * s * s;
      }
    }
  }
  B *= (1 - kappa) * (1 - kappa);
  const C = Math.pow(kappa - pe * (1 - kappa), 2);
  const variance = Math.max(0, A + B - C) / (Math.pow(1 - pe, 2) * n);
  const se = Math.sqrt(variance);
  const ciLow = Math.max(-1, kappa - 1.96 * se);
  const ciHigh = Math.min(1, kappa + 1.96 * se);

  return {
    raterA,
    raterB,
    nPairs: n,
    observedAgreement: po,
    expectedAgreement: pe,
    kappa,
    se,
    ciLow,
    ciHigh,
  };
}

function sortCategories(categories: string[], level: MeasurementLevel): string[] {
  if (level === "ordinal") {
    const allNumeric = categories.every((c) => !Number.isNaN(Number(c)));
    if (allNumeric) {
      return [...categories].sort((a, b) => Number(a) - Number(b));
    }
  }
  return [...categories].sort((a, b) => a.localeCompare(b));
}

export function computeKrippendorffAlpha(
  units: Array<Array<string | null>>,
  level: MeasurementLevel
): { alpha: number; categories: string[]; pairableUnits: number } {
  const validUnits = units
    .map((u) => u.filter((v): v is string => v !== null))
    .filter((u) => u.length >= 2);

  if (validUnits.length === 0) {
    return { alpha: 0, categories: [], pairableUnits: 0 };
  }

  const catSet = new Set<string>();
  for (const u of validUnits) {
    for (const v of u) catSet.add(v);
  }
  const categories = sortCategories(Array.from(catSet), level);
  const k = categories.length;
  const idxMap = new Map<string, number>();
  categories.forEach((c, i) => idxMap.set(c, i));

  // Coincidence matrix O[c][k]
  const O: number[][] = Array.from({ length: k }, () => new Array(k).fill(0));
  let totalValues = 0;

  for (const u of validUnits) {
    const mu = u.length;
    totalValues += mu;
    const weight = 1 / (mu - 1);
    for (let i = 0; i < mu; i++) {
      const ci = idxMap.get(u[i])!;
      for (let j = 0; j < mu; j++) {
        if (i === j) continue;
        const cj = idxMap.get(u[j])!;
        O[ci][cj] += weight;
      }
    }
  }

  const nc = O.map((r) => r.reduce((a, b) => a + b, 0));

  const deltaSq = (c: number, kIdx: number): number => {
    if (c === kIdx) return 0;
    if (level === "nominal") return 1;
    // Ordinal distance squared (Krippendorff, 2011)
    const lo = Math.min(c, kIdx);
    const hi = Math.max(c, kIdx);
    let sum = 0;
    for (let g = lo; g <= hi; g++) {
      sum += nc[g];
    }
    const diff = sum - (nc[c] + nc[kIdx]) / 2;
    return diff * diff;
  };

  let doNum = 0;
  let deNum = 0;
  for (let c = 0; c < k; c++) {
    for (let j = 0; j < k; j++) {
      if (c === j) continue;
      const d2 = deltaSq(c, j);
      doNum += O[c][j] * d2;
      deNum += nc[c] * nc[j] * d2;
    }
  }

  if (deNum <= 1e-12 || totalValues <= 1) {
    return {
      alpha: doNum <= 1e-12 ? 1 : 0,
      categories,
      pairableUnits: validUnits.length,
    };
  }

  const Do = doNum / totalValues;
  const De = deNum / (totalValues * (totalValues - 1));
  const alpha = 1 - Do / De;

  return { alpha, categories, pairableUnits: validUnits.length };
}

export function computeInterRaterReport(
  table: ParsedTable,
  config: {
    idCol: string | null;
    verbatimCol: string | null;
    raterCols: string[];
    level: MeasurementLevel;
  }
): InterRaterReport | null {
  const { headers, rows } = table;
  const { idCol, verbatimCol, raterCols, level } = config;
  if (raterCols.length < 2 || rows.length === 0) return null;

  const idIdx = idCol ? headers.indexOf(idCol) : -1;
  const verbIdx = verbatimCol ? headers.indexOf(verbatimCol) : -1;
  const raterIndices = raterCols
    .map((c) => headers.indexOf(c))
    .filter((i) => i >= 0);

  if (raterIndices.length < 2) return null;

  const units: Array<Array<string | null>> = [];
  const disagreements: DisagreementUnit[] = [];
  let exactAgreeUnits = 0;
  let pairableUnitCount = 0;

  rows.forEach((r, rowIdx) => {
    const unitRatings = raterIndices.map((idx) => normalizeRating(r[idx]));
    units.push(unitRatings);

    const nonNull = unitRatings.filter((v): v is string => v !== null);
    if (nonNull.length >= 2) {
      pairableUnitCount++;
      const distinct = Array.from(new Set(nonNull));
      if (distinct.length === 1) {
        exactAgreeUnits++;
      } else {
        const ratingsRecord: Record<string, string | null> = {};
        raterCols.forEach((col, i) => {
          ratingsRecord[col] = unitRatings[i];
        });
        disagreements.push({
          rowIndex: rowIdx,
          unitId:
            idIdx >= 0 && r[idIdx] ? r[idIdx] : `#${rowIdx + 1}`,
          verbatim: verbIdx >= 0 ? r[verbIdx] : undefined,
          ratings: ratingsRecord,
          distinctLabels: distinct,
        });
      }
    }
  });

  const kripp = computeKrippendorffAlpha(units, level);

  // Pairwise Cohen's Kappas
  const pairwiseKappas: CohenKappaResult[] = [];
  for (let a = 0; a < raterCols.length; a++) {
    for (let b = a + 1; b < raterCols.length; b++) {
      const pairs: Array<[string, string]> = [];
      for (const u of units) {
        if (u[a] !== null && u[b] !== null) {
          pairs.push([u[a]!, u[b]!]);
        }
      }
      pairwiseKappas.push(
        computeCohenKappaPair(raterCols[a], raterCols[b], pairs)
      );
    }
  }

  // Confusion matrix for primary pair (rater 0 vs rater 1)
  const labels = kripp.categories;
  const labelIdx = new Map<string, number>();
  labels.forEach((l, i) => labelIdx.set(l, i));
  const confCounts: number[][] = Array.from({ length: labels.length }, () =>
    new Array(labels.length).fill(0)
  );
  const confusionPairMap = new Map<string, ConfusionPair>();

  for (const u of units) {
    if (u[0] !== null && u[1] !== null) {
      const ia = labelIdx.get(u[0]);
      const ib = labelIdx.get(u[1]);
      if (ia !== undefined && ib !== undefined) {
        confCounts[ia][ib]++;
        if (u[0] !== u[1]) {
          const [l1, l2] =
            u[0].localeCompare(u[1]) <= 0 ? [u[0], u[1]] : [u[1], u[0]];
          const key = `${l1}|||${l2}`;
          const existing = confusionPairMap.get(key);
          if (existing) existing.count++;
          else confusionPairMap.set(key, { labelA: l1, labelB: l2, count: 1 });
        }
      }
    }
  }

  const topConfusions = Array.from(confusionPairMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    level,
    raterColumns: raterCols,
    categories: labels,
    totalRows: rows.length,
    pairableUnits: pairableUnitCount,
    exactAllRatersAgreement:
      pairableUnitCount > 0 ? exactAgreeUnits / pairableUnitCount : 0,
    krippendorffAlpha: kripp.alpha,
    cohenKappa: pairwiseKappas[0],
    pairwiseKappas,
    confusionMatrix: {
      raterA: raterCols[0],
      raterB: raterCols[1],
      labels,
      counts: confCounts,
    },
    topConfusions,
    disagreements,
  };
}

export function interpretLandisKoch(
  kappa: number,
  locale: Locale
): { label: string; tone: "good" | "warn" | "bad" } {
  const isEn = locale === "en";
  if (kappa >= 0.81) {
    return {
      label: isEn ? "Almost perfect (Landis & Koch)" : "Quasi parfait (Landis & Koch)",
      tone: "good",
    };
  }
  if (kappa >= 0.61) {
    return {
      label: isEn ? "Substantial (Landis & Koch)" : "Substantiel (Landis & Koch)",
      tone: "good",
    };
  }
  if (kappa >= 0.41) {
    return {
      label: isEn ? "Moderate (Landis & Koch)" : "Modéré (Landis & Koch)",
      tone: "warn",
    };
  }
  if (kappa >= 0.21) {
    return {
      label: isEn ? "Fair (Landis & Koch)" : "Passable (Landis & Koch)",
      tone: "warn",
    };
  }
  return {
    label: isEn ? "Slight / Poor (Landis & Koch)" : "Faible (Landis & Koch)",
    tone: "bad",
  };
}

export function interpretKrippendorff(
  alpha: number,
  locale: Locale
): { label: string; tone: "good" | "warn" | "bad" } {
  const isEn = locale === "en";
  if (alpha >= 0.8) {
    return {
      label: isEn ? "Reliable (α ≥ 0.80)" : "Fiable (α ≥ 0,80)",
      tone: "good",
    };
  }
  if (alpha >= 0.667) {
    return {
      label: isEn
        ? "Tentative conclusions (0.667–0.799)"
        : "Conclusions provisoires (0,667–0,799)",
      tone: "warn",
    };
  }
  return {
    label: isEn
      ? "Codebook revision recommended (α < 0.667)"
      : "Révision du livre de codes recommandée (α < 0,667)",
    tone: "bad",
  };
}

export function buildInterRaterMarkdown(
  report: InterRaterReport,
  arbitrations: Record<number, string>,
  locale: Locale
): string {
  const isEn = locale === "en";
  const date = new Date().toISOString().slice(0, 10);
  const fmt = (n: number) => n.toFixed(3);
  const pct = (n: number) => `${(n * 100).toFixed(1)} %`;

  const lines: string[] = [
    isEn
      ? `# Inter-Rater Reliability Report (${date})`
      : `# Rapport d'accord inter-juges (${date})`,
    "",
    isEn
      ? `Computed 100% locally in browser via **Pollinea Académie (OT03)**.`
      : `Calculé 100 % localement dans le navigateur via **Pollinea Académie (OT03)**.`,
    "",
    isEn
      ? `- **Coders (${report.raterColumns.length}):** ${report.raterColumns.join(", ")}\n- **Pairable units:** ${report.pairableUnits} / ${report.totalRows}\n- **Measurement level:** ${report.level}\n- **Exact agreement:** ${pct(report.exactAllRatersAgreement)}\n- **Krippendorff's Alpha (α):** ${fmt(report.krippendorffAlpha)} — ${interpretKrippendorff(report.krippendorffAlpha, locale).label}`
      : `- **Codeurs (${report.raterColumns.length}) :** ${report.raterColumns.join(", ")}\n- **Unités comparables :** ${report.pairableUnits} / ${report.totalRows}\n- **Niveau de mesure :** ${report.level === "nominal" ? "Nominal" : "Ordinal"}\n- **Accord brut exact :** ${pct(report.exactAllRatersAgreement)}\n- **Alpha de Krippendorff (α) :** ${fmt(report.krippendorffAlpha)} — ${interpretKrippendorff(report.krippendorffAlpha, locale).label}`,
  ];

  if (report.cohenKappa && report.raterColumns.length === 2) {
    const k = report.cohenKappa;
    lines.push(
      isEn
        ? `- **Cohen's Kappa (κ):** ${fmt(k.kappa)} (95% CI [${fmt(k.ciLow)}, ${fmt(k.ciHigh)}], SE = ${fmt(k.se)}, n = ${k.nPairs}) — ${interpretLandisKoch(k.kappa, locale).label}`
        : `- **Kappa de Cohen (κ) :** ${fmt(k.kappa)} (IC 95 % [${fmt(k.ciLow)} ; ${fmt(k.ciHigh)}], ET = ${fmt(k.se)}, n = ${k.nPairs}) — ${interpretLandisKoch(k.kappa, locale).label}`
    );
  }

  if (report.topConfusions.length > 0) {
    lines.push(
      "",
      isEn ? "## Most Frequent Code Confusions" : "## Confusions de codes les plus fréquentes",
      ""
    );
    for (const c of report.topConfusions) {
      lines.push(`- **${c.labelA}** ↔ **${c.labelB}** : ${c.count}`);
    }
  }

  lines.push(
    "",
    isEn
      ? `## Disagreements to Arbitrate (${report.disagreements.length})`
      : `## Désaccords à arbitrer (${report.disagreements.length})`,
    ""
  );

  if (report.disagreements.length === 0) {
    lines.push(isEn ? "Zero disagreements detected." : "Aucun désaccord détecté.");
  } else {
    const cols = [
      isEn ? "Unit" : "Unité",
      ...report.raterColumns,
      isEn ? "Arbitrated Code" : "Décision d'arbitrage",
    ];
    lines.push(`| ${cols.join(" | ")} |`, `| ${cols.map(() => "---").join(" | ")} |`);
    for (const d of report.disagreements) {
      const cells = [
        d.unitId,
        ...report.raterColumns.map((c) => d.ratings[c] ?? "—"),
        arbitrations[d.rowIndex] || "—",
      ];
      lines.push(`| ${cells.join(" | ")} |`);
    }
  }

  return lines.join("\n");
}

export function buildDisagreementsCsv(
  report: InterRaterReport,
  arbitrations: Record<number, string>,
  locale: Locale
): string {
  const isEn = locale === "en";
  const esc = (v: unknown) => {
    const s = String(v ?? "").replace(/\r?\n/g, " ");
    return /[",;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = [
    isEn ? "Unit_ID" : "Unite_ID",
    ...(report.disagreements.some((d) => d.verbatim)
      ? [isEn ? "Verbatim" : "Verbatim"]
      : []),
    ...report.raterColumns,
    isEn ? "Arbitrated_Code" : "Code_arbitre",
  ];
  const hasVerbatim = report.disagreements.some((d) => d.verbatim);

  const rows = report.disagreements.map((d) => [
    d.unitId,
    ...(hasVerbatim ? [d.verbatim || ""] : []),
    ...report.raterColumns.map((c) => d.ratings[c] ?? ""),
    arbitrations[d.rowIndex] || "",
  ]);

  return (
    "\uFEFF" +
    [header, ...rows].map((row) => row.map(esc).join(",")).join("\r\n")
  );
}
