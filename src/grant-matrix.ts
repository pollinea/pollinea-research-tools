import type { Locale } from "./i18n.ts";

export type PillarKey =
  | "gaps"
  | "objectives"
  | "methods"
  | "deliverables"
  | "budget";

export type AuditTargetSection = PillarKey | "settings";

export type ProgramPresetId =
  | "frqsc-releve"
  | "crsh-dev"
  | "crsh-savoir"
  | "irsc-projet"
  | "custom";

export type BudgetCategory =
  | "phq"
  | "fonctionnement"
  | "mobilisation"
  | "equipement"
  | "deplacement";

export type Quarter = 1 | 2 | 3 | 4;

export interface CompetitionPreset {
  id: ProgramPresetId;
  label: Record<Locale, string>;
  agency: Record<Locale, string>;
  defaultCeiling: number;
  defaultDurationYears: number;
  expectsPhq: boolean;
  note: Record<Locale, string>;
}

export interface KnowledgeGap {
  id: string; // L1..Ln
  title: string;
  evidenceNote: string;
}

export interface GrantObjective {
  id: string; // O1..On
  title: string;
  gapIds: string[];
}

export interface GrantMethod {
  id: string; // M1..Mn
  title: string;
  designNote: string;
  objectiveIds: string[];
}

export interface TimelineDeliverable {
  id: string; // E1..En
  title: string;
  methodIds: string[];
  startYear: number;
  startQuarter: Quarter;
  endYear: number;
  endQuarter: Quarter;
}

export interface BudgetLine {
  id: string; // B1..Bn
  label: string;
  category: BudgetCategory;
  amount: number;
  linkedMethodIds: string[];
  linkedObjectiveIds: string[];
  justification: string;
}

export interface GrantProject {
  projectTitle: string;
  programPresetId: ProgramPresetId;
  ceilingAmount: number;
  durationYears: number;
  expectsPhq: boolean;
  gaps: KnowledgeGap[];
  objectives: GrantObjective[];
  methods: GrantMethod[];
  deliverables: TimelineDeliverable[];
  budgetLines: BudgetLine[];
}

export type AuditSeverity = "error" | "warning";

export type AuditReadiness = "incomplete" | "blocking" | "review" | "aligned";

export interface AuditFinding {
  id: string;
  ruleCode: string;
  severity: AuditSeverity;
  target: AuditTargetSection;
  itemId?: string;
  title: Record<Locale, string>;
  detail: Record<Locale, string>;
}

export interface AlignmentChainRow {
  gap: KnowledgeGap | null;
  objective: GrantObjective | null;
  methods: GrantMethod[];
  deliverables: TimelineDeliverable[];
  budgetLines: BudgetLine[];
  allocatedAmount: number;
  hasDefect: boolean;
}

export interface GrantAuditReport {
  readiness: AuditReadiness;
  alignmentScore: number; // 0..100 deterministic structural score
  errorCount: number;
  warningCount: number;
  emptyPillars: PillarKey[];
  findings: AuditFinding[];
  totalBudget: number;
  ceilingDelta: number; // ceilingAmount - totalBudget (negative = over)
  ceilingUsagePct: number;
  budgetByCategory: Record<BudgetCategory, number>;
  phqAmount: number;
  phqSharePct: number;
  metrics: {
    gapsTotal: number;
    gapsCovered: number;
    objectivesTotal: number;
    objectivesWithMethod: number;
    methodsTotal: number;
    methodsScheduled: number;
    budgetLinesTotal: number;
    budgetLinesLinked: number;
  };
  alignmentRows: AlignmentChainRow[];
  orphanMethods: GrantMethod[];
  orphanDeliverables: TimelineDeliverable[];
  orphanBudgetLines: BudgetLine[];
}

export const COMPETITION_PRESETS: CompetitionPreset[] = [
  {
    id: "frqsc-releve",
    label: {
      fr: "FRQSC — Soutien à la recherche pour la relève professorale",
      en: "FRQSC — New Academics Research Support",
    },
    agency: { fr: "FRQSC (Québec)", en: "FRQSC (Québec)" },
    defaultCeiling: 45000,
    defaultDurationYears: 3,
    expectsPhq: true,
    note: {
      fr: "Plafond indicatif 45 000 $ sur 3 ans (hors suppléments). La formation étudiante (PHQ) est attendue.",
      en: "Typical ceiling $45,000 over 3 years (excluding supplements). Student training (HQP) is expected.",
    },
  },
  {
    id: "crsh-dev",
    label: {
      fr: "CRSH — Subvention de développement Savoir",
      en: "SSHRC — Insight Development Grant",
    },
    agency: { fr: "CRSH / SSHRC", en: "SSHRC" },
    defaultCeiling: 75000,
    defaultDurationYears: 2,
    expectsPhq: true,
    note: {
      fr: "Plafond 75 000 $ sur 1 à 2 ans. Convient aux projets exploratoires ou pilotes avec formation étudiante.",
      en: "Ceiling $75,000 over 1–2 years. Suited to initial or pilot research with student training.",
    },
  },
  {
    id: "crsh-savoir",
    label: {
      fr: "CRSH — Subvention Savoir",
      en: "SSHRC — Insight Grant",
    },
    agency: { fr: "CRSH / SSHRC", en: "SSHRC" },
    defaultCeiling: 400000,
    defaultDurationYears: 5,
    expectsPhq: true,
    note: {
      fr: "Volet A (7 000–100 000 $) ou Volet B (100 001–400 000 $) sur 2 à 5 ans. Plafond modifiable ci-dessous.",
      en: "Stream A ($7k–$100k) or Stream B ($100k–$400k) over 2–5 years. Ceiling is editable below.",
    },
  },
  {
    id: "irsc-projet",
    label: {
      fr: "IRSC — Subvention Projet",
      en: "CIHR — Project Grant",
    },
    agency: { fr: "IRSC / CIHR", en: "CIHR" },
    defaultCeiling: 950000,
    defaultDurationYears: 5,
    expectsPhq: true,
    note: {
      fr: "Pas de plafond fixe officiel ; montant indicatif modifiable selon l'envergure de votre protocole (1 à 5 ans).",
      en: "No fixed official cap; adjust the target ceiling and duration (1–5 years) to match your protocol.",
    },
  },
  {
    id: "custom",
    label: {
      fr: "Libre / Concours personnalisé (ANR, FNS, interne, fondation)",
      en: "Custom / Open Competition (ERC, ANR, NSF, internal)",
    },
    agency: { fr: "Personnalisé", en: "Custom" },
    defaultCeiling: 100000,
    defaultDurationYears: 3,
    expectsPhq: false,
    note: {
      fr: "Définissez librement le plafond budgétaire, la durée en années et l'exigence de formation étudiante (PHQ).",
      en: "Freely set the budget ceiling, project duration in years, and whether student training (HQP) is expected.",
    },
  },
];

export const BUDGET_CATEGORIES: Array<{
  id: BudgetCategory;
  label: Record<Locale, string>;
  shortLabel: Record<Locale, string>;
}> = [
  {
    id: "phq",
    label: {
      fr: "PHQ / Formation étudiante (bourses, salaires aux. recherche)",
      en: "HQP / Student training (stipends, RA salaries)",
    },
    shortLabel: { fr: "PHQ / Étudiants", en: "HQP / Students" },
  },
  {
    id: "fonctionnement",
    label: {
      fr: "Fonctionnement (collecte, transcription, licences, compensations)",
      en: "Operating (data collection, transcription, licenses, participant stipends)",
    },
    shortLabel: { fr: "Fonctionnement", en: "Operating" },
  },
  {
    id: "mobilisation",
    label: {
      fr: "Mobilisation des connaissances (libre accès, ateliers, transfert)",
      en: "Knowledge mobilization (open access, workshops, transfer)",
    },
    shortLabel: { fr: "Mobilisation", en: "Mobilization" },
  },
  {
    id: "equipement",
    label: {
      fr: "Équipement & infrastructure (matériel dédié, capteurs, stockage)",
      en: "Equipment & infrastructure (dedicated hardware, sensors, storage)",
    },
    shortLabel: { fr: "Équipement", en: "Equipment" },
  },
  {
    id: "deplacement",
    label: {
      fr: "Déplacements (terrain, colloques scientifiques, réunions d'équipe)",
      en: "Travel (fieldwork, scientific conferences, team meetings)",
    },
    shortLabel: { fr: "Déplacements", en: "Travel" },
  },
];

export const PILLAR_LABELS: Record<PillarKey, Record<Locale, string>> = {
  gaps: {
    fr: "1. Lacunes dans les connaissances",
    en: "1. Knowledge Gaps",
  },
  objectives: {
    fr: "2. Objectifs de recherche",
    en: "2. Research Objectives",
  },
  methods: {
    fr: "3. Méthodes & volets",
    en: "3. Methods & Workstreams",
  },
  deliverables: {
    fr: "4. Échéancier & livrables",
    en: "4. Timeline & Deliverables",
  },
  budget: {
    fr: "5. Budget & PHQ",
    en: "5. Budget & HQP",
  },
};

export function getPresetById(id: ProgramPresetId): CompetitionPreset {
  return (
    COMPETITION_PRESETS.find((p) => p.id === id) ?? COMPETITION_PRESETS[0]
  );
}

export function getBudgetCategoryLabel(
  category: BudgetCategory,
  locale: Locale,
  short = false
): string {
  const found =
    BUDGET_CATEGORIES.find((c) => c.id === category) ?? BUDGET_CATEGORIES[1];
  return short ? found.shortLabel[locale] : found.label[locale];
}

export function nextSequentialId(
  prefix: "L" | "O" | "M" | "E" | "B",
  existingIds: string[]
): string {
  let maxNum = 0;
  const re = new RegExp(`^${prefix}(\\d+)$`, "i");
  for (const id of existingIds) {
    const m = re.exec(id.trim());
    if (m) {
      const n = Number(m[1]);
      if (Number.isFinite(n) && n > maxNum) maxNum = n;
    }
  }
  return `${prefix}${maxNum + 1}`;
}

export function formatPeriodRange(
  d: Pick<
    TimelineDeliverable,
    "startYear" | "startQuarter" | "endYear" | "endQuarter"
  >,
  locale: Locale
): string {
  const yPrefix = locale === "en" ? "Y" : "A";
  const qPrefix = locale === "en" ? "Q" : "T";
  const start = `${yPrefix}${d.startYear}-${qPrefix}${d.startQuarter}`;
  const end = `${yPrefix}${d.endYear}-${qPrefix}${d.endQuarter}`;
  return start === end ? start : `${start} → ${end}`;
}

export function formatCurrency(amount: number, locale: Locale): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (locale === "en") {
    return (
      "$" +
      Math.round(safe).toLocaleString("en-CA", {
        maximumFractionDigits: 0,
      })
    );
  }
  return (
    Math.round(safe).toLocaleString("fr-CA", {
      maximumFractionDigits: 0,
    }) + " $"
  );
}

export function createEmptyGrantProject(
  presetId: ProgramPresetId = "frqsc-releve"
): GrantProject {
  const preset = getPresetById(presetId);
  return {
    projectTitle: "",
    programPresetId: preset.id,
    ceilingAmount: preset.defaultCeiling,
    durationYears: preset.defaultDurationYears,
    expectsPhq: preset.expectsPhq,
    gaps: [],
    objectives: [],
    methods: [],
    deliverables: [],
    budgetLines: [],
  };
}

export function applyPresetToProject(
  project: GrantProject,
  presetId: ProgramPresetId
): GrantProject {
  const preset = getPresetById(presetId);
  return {
    ...project,
    programPresetId: preset.id,
    ceilingAmount: preset.defaultCeiling,
    durationYears: preset.defaultDurationYears,
    expectsPhq: preset.expectsPhq,
  };
}

/**
 * Deterministic pre-audit engine (0 AI).
 * Evaluates structural completeness, cross-pillar alignment, timeline consistency,
 * budget ceiling compliance, and student training (PHQ) coverage.
 */
export function runGrantPreAudit(project: GrantProject): GrantAuditReport {
  const findings: AuditFinding[] = [];
  const emptyPillars: PillarKey[] = [];

  const gapIds = new Set(project.gaps.map((g) => g.id));
  const objectiveIds = new Set(project.objectives.map((o) => o.id));
  const methodIds = new Set(project.methods.map((m) => m.id));

  // 1. Mandatory pillars check (never claim favorable if any pillar is empty)
  const pillarCounts: Array<{ key: PillarKey; count: number }> = [
    { key: "gaps", count: project.gaps.length },
    { key: "objectives", count: project.objectives.length },
    { key: "methods", count: project.methods.length },
    { key: "deliverables", count: project.deliverables.length },
    { key: "budget", count: project.budgetLines.length },
  ];

  for (const p of pillarCounts) {
    if (p.count === 0) {
      emptyPillars.push(p.key);
      findings.push({
        id: `empty-${p.key}`,
        ruleCode: "EMPTY_PILLAR",
        severity: "error",
        target: p.key,
        title: {
          fr: `Pilier obligatoire vide : ${PILLAR_LABELS[p.key].fr}`,
          en: `Mandatory pillar empty: ${PILLAR_LABELS[p.key].en}`,
        },
        detail: {
          fr: "Un pré-audit ne peut jamais conclure à un alignement favorable tant qu'un des cinq piliers structurels est vide.",
          en: "A pre-audit can never report structural alignment while any of the five mandatory pillars is empty.",
        },
      });
    }
  }

  // 2. Knowledge gaps (L) -> Objectives (O) coverage
  const coveredGapIds = new Set<string>();
  for (const obj of project.objectives) {
    const validGaps = obj.gapIds.filter((gid) => gapIds.has(gid));
    for (const gid of validGaps) coveredGapIds.add(gid);

    if (project.gaps.length > 0 && validGaps.length === 0) {
      findings.push({
        id: `obj-no-gap-${obj.id}`,
        ruleCode: "OBJECTIVE_NO_GAP",
        severity: "warning",
        target: "objectives",
        itemId: obj.id,
        title: {
          fr: `Objectif ${obj.id} non rattaché à une lacune dans les connaissances`,
          en: `Objective ${obj.id} is not linked to any knowledge gap`,
        },
        detail: {
          fr: `Reliez « ${obj.title || obj.id} » à au moins une lacune (L) pour ancrer la pertinence scientifique devant le comité.`,
          en: `Link "${obj.title || obj.id}" to at least one knowledge gap (L) so the scientific rationale is explicit for reviewers.`,
        },
      });
    }
  }

  for (const gap of project.gaps) {
    if (!coveredGapIds.has(gap.id)) {
      findings.push({
        id: `gap-no-obj-${gap.id}`,
        ruleCode: "UNLINKED_GAP",
        severity: "error",
        target: "objectives",
        itemId: gap.id,
        title: {
          fr: `Lacune ${gap.id} sans aucun objectif associé`,
          en: `Knowledge gap ${gap.id} has no linked objective`,
        },
        detail: {
          fr: `La lacune « ${gap.title || gap.id} » est annoncée dans la problématique mais aucun objectif (O) n'y répond.`,
          en: `Gap "${gap.title || gap.id}" is stated in the rationale, yet no research objective (O) addresses it.`,
        },
      });
    }
  }

  // 3. Objectives (O) -> Methods (M) coverage
  const coveredObjectiveIds = new Set<string>();
  for (const meth of project.methods) {
    const validObjs = meth.objectiveIds.filter((oid) => objectiveIds.has(oid));
    for (const oid of validObjs) coveredObjectiveIds.add(oid);

    if (project.objectives.length > 0 && validObjs.length === 0) {
      findings.push({
        id: `meth-no-obj-${meth.id}`,
        ruleCode: "METHOD_NO_OBJECTIVE",
        severity: "warning",
        target: "methods",
        itemId: meth.id,
        title: {
          fr: `Méthode ${meth.id} non reliée à un objectif`,
          en: `Method ${meth.id} is not linked to any objective`,
        },
        detail: {
          fr: `Le volet « ${meth.title || meth.id} » n'indique pas quel objectif (O) il permet d'atteindre.`,
          en: `Workstream "${meth.title || meth.id}" does not specify which objective (O) it serves.`,
        },
      });
    }
  }

  for (const obj of project.objectives) {
    if (!coveredObjectiveIds.has(obj.id)) {
      findings.push({
        id: `obj-no-meth-${obj.id}`,
        ruleCode: "OBJECTIVE_NO_METHOD",
        severity: "error",
        target: "methods",
        itemId: obj.id,
        title: {
          fr: `Objectif ${obj.id} sans méthode ni volet opérationnel`,
          en: `Objective ${obj.id} has no linked method`,
        },
        detail: {
          fr: `L'objectif « ${obj.title || obj.id} » n'est couvert par aucune méthode (M) : un comité y verra une promesse non opérationnalisée.`,
          en: `Objective "${obj.title || obj.id}" has no method (M) attached: reviewers will flag it as unoperationalized.`,
        },
      });
    }
  }

  // 4. Methods (M) -> Timeline deliverables (E) coverage & range validation
  const scheduledMethodIds = new Set<string>();
  let invalidRangeCount = 0;

  for (const deliv of project.deliverables) {
    const validMeths = deliv.methodIds.filter((mid) => methodIds.has(mid));
    for (const mid of validMeths) scheduledMethodIds.add(mid);

    if (project.methods.length > 0 && validMeths.length === 0) {
      findings.push({
        id: `deliv-no-meth-${deliv.id}`,
        ruleCode: "DELIVERABLE_NO_METHOD",
        severity: "warning",
        target: "deliverables",
        itemId: deliv.id,
        title: {
          fr: `Livrable ${deliv.id} détaché de toute méthode`,
          en: `Deliverable ${deliv.id} is unlinked to any method`,
        },
        detail: {
          fr: `Rattachez « ${deliv.title || deliv.id} » au(x) volet(s) méthodologique(s) (M) qui le produisent.`,
          en: `Link "${deliv.title || deliv.id}" to the method(s) (M) responsible for producing it.`,
        },
      });
    }

    const startSlot = (deliv.startYear - 1) * 4 + deliv.startQuarter;
    const endSlot = (deliv.endYear - 1) * 4 + deliv.endQuarter;
    if (endSlot < startSlot) {
      invalidRangeCount++;
      findings.push({
        id: `deliv-inverted-${deliv.id}`,
        ruleCode: "TIMELINE_INVERTED",
        severity: "error",
        target: "deliverables",
        itemId: deliv.id,
        title: {
          fr: `Livrable ${deliv.id} : fin antérieure au début`,
          en: `Deliverable ${deliv.id}: end period precedes start`,
        },
        detail: {
          fr: `La plage ${formatPeriodRange(deliv, "fr")} est inversée. Corrigez les années ou trimestres.`,
          en: `Period ${formatPeriodRange(deliv, "en")} is inverted. Adjust the start or end year/quarter.`,
        },
      });
    } else if (deliv.endYear > project.durationYears) {
      invalidRangeCount++;
      findings.push({
        id: `deliv-overflow-${deliv.id}`,
        ruleCode: "TIMELINE_OUT_OF_RANGE",
        severity: "warning",
        target: "deliverables",
        itemId: deliv.id,
        title: {
          fr: `Livrable ${deliv.id} dépasse la durée du concours (${project.durationYears} ans)`,
          en: `Deliverable ${deliv.id} exceeds grant duration (${project.durationYears} yrs)`,
        },
        detail: {
          fr: `L'échéance se termine en A${deliv.endYear}-T${deliv.endQuarter}, au-delà des ${project.durationYears} années configurées.`,
          en: `Schedule ends in Y${deliv.endYear}-Q${deliv.endQuarter}, beyond the configured ${project.durationYears}-year window.`,
        },
      });
    }
  }

  for (const meth of project.methods) {
    if (!scheduledMethodIds.has(meth.id)) {
      findings.push({
        id: `meth-no-deliv-${meth.id}`,
        ruleCode: "METHOD_NO_TIMELINE",
        severity: "error",
        target: "deliverables",
        itemId: meth.id,
        title: {
          fr: `Méthode ${meth.id} sans jalon ni livrable à l'échéancier`,
          en: `Method ${meth.id} has no scheduled timeline deliverable`,
        },
        detail: {
          fr: `Le volet « ${meth.title || meth.id} » n'apparaît dans aucun jalon (E) de l'échéancier.`,
          en: `Workstream "${meth.title || meth.id}" is missing from the timeline deliverables (E).`,
        },
      });
    }
  }

  // 5. Budget (B) linking, ceiling & PHQ checks
  const budgetByCategory: Record<BudgetCategory, number> = {
    phq: 0,
    fonctionnement: 0,
    mobilisation: 0,
    equipement: 0,
    deplacement: 0,
  };

  let totalBudget = 0;
  let linkedBudgetLines = 0;
  const orphanBudgetLines: BudgetLine[] = [];

  for (const line of project.budgetLines) {
    const safeAmt = Number.isFinite(line.amount) ? Math.max(0, line.amount) : 0;
    totalBudget += safeAmt;
    budgetByCategory[line.category] =
      (budgetByCategory[line.category] || 0) + safeAmt;

    const validM = line.linkedMethodIds.filter((mid) => methodIds.has(mid));
    const validO = line.linkedObjectiveIds.filter((oid) =>
      objectiveIds.has(oid)
    );

    if (validM.length === 0 && validO.length === 0) {
      orphanBudgetLines.push(line);
      findings.push({
        id: `budget-orphan-${line.id}`,
        ruleCode: "ORPHAN_BUDGET",
        severity: "error",
        target: "budget",
        itemId: line.id,
        title: {
          fr: `Poste budgétaire orphelin : ${line.id}`,
          en: `Orphan budget line: ${line.id}`,
        },
        detail: {
          fr: `Le poste « ${line.label || line.id} » (${formatCurrency(safeAmt, "fr")}) n'est rattaché à aucune méthode (M) ni objectif (O) : risque de coupure budgétaire par le comité.`,
          en: `Line "${line.label || line.id}" (${formatCurrency(safeAmt, "en")}) is linked to neither a method (M) nor an objective (O), risking committee cuts.`,
        },
      });
    } else {
      linkedBudgetLines++;
    }

    if (safeAmt <= 0) {
      findings.push({
        id: `budget-zero-${line.id}`,
        ruleCode: "BUDGET_ZERO_AMOUNT",
        severity: "warning",
        target: "budget",
        itemId: line.id,
        title: {
          fr: `Poste ${line.id} à montant nul (0 $)`,
          en: `Budget line ${line.id} has zero amount ($0)`,
        },
        detail: {
          fr: `Renseignez un montant réaliste ou supprimez le poste « ${line.label || line.id} ».`,
          en: `Enter a realistic amount or remove "${line.label || line.id}".`,
        },
      });
    }
  }

  const ceilingAmount = Math.max(0, project.ceilingAmount);
  const ceilingDelta = ceilingAmount - totalBudget;
  const ceilingUsagePct =
    ceilingAmount > 0 ? Math.round((totalBudget / ceilingAmount) * 1000) / 10 : 0;

  if (ceilingAmount > 0 && totalBudget > ceilingAmount) {
    findings.push({
      id: "budget-over-ceiling",
      ruleCode: "BUDGET_OVER_CEILING",
      severity: "error",
      target: "budget",
      title: {
        fr: `Budget total supérieur au plafond du concours (+${formatCurrency(totalBudget - ceilingAmount, "fr")})`,
        en: `Total budget exceeds competition ceiling (+${formatCurrency(totalBudget - ceilingAmount, "en")})`,
      },
      detail: {
        fr: `Total demandé : ${formatCurrency(totalBudget, "fr")} pour un plafond configuré de ${formatCurrency(ceilingAmount, "fr")}. Réduisez certains postes ou ajustez le concours.`,
        en: `Requested total is ${formatCurrency(totalBudget, "en")} against a configured ceiling of ${formatCurrency(ceilingAmount, "en")}. Trim lines or verify the competition cap.`,
      },
    });
  }

  const phqAmount = budgetByCategory.phq;
  const phqSharePct =
    totalBudget > 0 ? Math.round((phqAmount / totalBudget) * 1000) / 10 : 0;

  if (project.expectsPhq && project.budgetLines.length > 0 && phqAmount <= 0) {
    findings.push({
      id: "budget-zero-phq",
      ruleCode: "ZERO_PHQ",
      severity: "warning",
      target: "budget",
      title: {
        fr: "Aucun poste PHQ (formation étudiante) alloué",
        en: "Zero HQP (student training) allocation",
      },
      detail: {
        fr: "Ce concours évalue la formation de personnel hautement qualifié (PHQ). Ajoutez au moins une ligne PHQ (bourses ou salaires étudiants) ou désactivez l'attente PHQ dans les paramètres.",
        en: "This competition expects Highly Qualified Personnel (HQP) training. Add at least one student stipend/RA line or toggle off the HQP expectation in settings.",
      },
    });
  }

  // 6. Compute deterministic structural alignment score (0..100)
  const nonEmptyPillarScore = (5 - emptyPillars.length) * 5; // max 25
  const gapRatio =
    project.gaps.length > 0 ? coveredGapIds.size / project.gaps.length : 0;
  const objRatio =
    project.objectives.length > 0
      ? coveredObjectiveIds.size / project.objectives.length
      : 0;
  const methRatio =
    project.methods.length > 0
      ? scheduledMethodIds.size / project.methods.length
      : 0;
  const budgetRatio =
    project.budgetLines.length > 0
      ? linkedBudgetLines / project.budgetLines.length
      : 0;

  const linkScore =
    gapRatio * 15 + objRatio * 15 + methRatio * 15 + budgetRatio * 15; // max 60

  const ceilingScore =
    project.budgetLines.length > 0 &&
    (ceilingAmount <= 0 || totalBudget <= ceilingAmount)
      ? 8
      : 0;
  const phqScore =
    project.budgetLines.length > 0 && (!project.expectsPhq || phqAmount > 0)
      ? 4
      : 0;
  const scheduleScore =
    project.deliverables.length > 0 && invalidRangeCount === 0 ? 3 : 0;

  let rawScore = Math.round(
    nonEmptyPillarScore + linkScore + ceilingScore + phqScore + scheduleScore
  );

  // Never allow a high score if mandatory pillars are missing
  if (emptyPillars.length === 5) {
    rawScore = 0;
  } else if (emptyPillars.length > 0) {
    rawScore = Math.min(rawScore, 60);
  }

  const errorCount = findings.filter((f) => f.severity === "error").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;

  let readiness: AuditReadiness;
  if (emptyPillars.length > 0) {
    readiness = "incomplete";
  } else if (errorCount > 0) {
    readiness = "blocking";
  } else if (warningCount > 0) {
    readiness = "review";
  } else {
    readiness = "aligned";
  }

  // 7. Build flat alignment matrix overview rows
  const alignmentRows: AlignmentChainRow[] = [];

  for (const gap of project.gaps) {
    const linkedObjs = project.objectives.filter((o) =>
      o.gapIds.includes(gap.id)
    );
    if (linkedObjs.length === 0) {
      alignmentRows.push({
        gap,
        objective: null,
        methods: [],
        deliverables: [],
        budgetLines: [],
        allocatedAmount: 0,
        hasDefect: true,
      });
    } else {
      for (const obj of linkedObjs) {
        const linkedMeths = project.methods.filter((m) =>
          m.objectiveIds.includes(obj.id)
        );
        const methIdSet = new Set(linkedMeths.map((m) => m.id));
        const linkedDelivs = project.deliverables.filter((d) =>
          d.methodIds.some((mid) => methIdSet.has(mid))
        );
        const linkedBudgets = project.budgetLines.filter(
          (b) =>
            b.linkedObjectiveIds.includes(obj.id) ||
            b.linkedMethodIds.some((mid) => methIdSet.has(mid))
        );
        const allocatedAmount = linkedBudgets.reduce(
          (acc, b) => acc + (Number.isFinite(b.amount) ? Math.max(0, b.amount) : 0),
          0
        );
        const hasUnscheduledMethod = linkedMeths.some(
          (m) => !scheduledMethodIds.has(m.id)
        );
        alignmentRows.push({
          gap,
          objective: obj,
          methods: linkedMeths,
          deliverables: linkedDelivs,
          budgetLines: linkedBudgets,
          allocatedAmount,
          hasDefect: linkedMeths.length === 0 || hasUnscheduledMethod,
        });
      }
    }
  }

  // Objectives with no linked gap
  const unlinkedGapObjectives = project.objectives.filter(
    (o) => o.gapIds.filter((gid) => gapIds.has(gid)).length === 0
  );
  for (const obj of unlinkedGapObjectives) {
    const linkedMeths = project.methods.filter((m) =>
      m.objectiveIds.includes(obj.id)
    );
    const methIdSet = new Set(linkedMeths.map((m) => m.id));
    const linkedDelivs = project.deliverables.filter((d) =>
      d.methodIds.some((mid) => methIdSet.has(mid))
    );
    const linkedBudgets = project.budgetLines.filter(
      (b) =>
        b.linkedObjectiveIds.includes(obj.id) ||
        b.linkedMethodIds.some((mid) => methIdSet.has(mid))
    );
    const allocatedAmount = linkedBudgets.reduce(
      (acc, b) => acc + (Number.isFinite(b.amount) ? Math.max(0, b.amount) : 0),
      0
    );
    alignmentRows.push({
      gap: null,
      objective: obj,
      methods: linkedMeths,
      deliverables: linkedDelivs,
      budgetLines: linkedBudgets,
      allocatedAmount,
      hasDefect: true,
    });
  }

  const orphanMethods = project.methods.filter(
    (m) => m.objectiveIds.filter((oid) => objectiveIds.has(oid)).length === 0
  );
  const orphanDeliverables = project.deliverables.filter(
    (d) => d.methodIds.filter((mid) => methodIds.has(mid)).length === 0
  );

  return {
    readiness,
    alignmentScore: Math.max(0, Math.min(100, rawScore)),
    errorCount,
    warningCount,
    emptyPillars,
    findings,
    totalBudget,
    ceilingDelta,
    ceilingUsagePct,
    budgetByCategory,
    phqAmount,
    phqSharePct,
    metrics: {
      gapsTotal: project.gaps.length,
      gapsCovered: coveredGapIds.size,
      objectivesTotal: project.objectives.length,
      objectivesWithMethod: coveredObjectiveIds.size,
      methodsTotal: project.methods.length,
      methodsScheduled: scheduledMethodIds.size,
      budgetLinesTotal: project.budgetLines.length,
      budgetLinesLinked: linkedBudgetLines,
    },
    alignmentRows,
    orphanMethods,
    orphanDeliverables,
    orphanBudgetLines,
  };
}

/**
 * Built-in Demo A: SSH / Health proposal with deliberate structural defects
 * so the deterministic pre-audit shines immediately:
 * - L3 unlinked to any objective
 * - O3 unlinked to any method
 * - M2 unscheduled (no timeline deliverable)
 * - B4 orphan budget line (linked to no method/objective)
 * - Total budget slightly above $75,000 CRSH Savoir Développement ceiling
 */
export const DEMO_PROJECT_DEFECTS: Record<Locale, GrantProject> = {
  fr: {
    projectTitle:
      "Soutien numérique et persévérance des personnes étudiantes de première génération au collégial",
    programPresetId: "crsh-dev",
    ceilingAmount: 75000,
    durationYears: 2,
    expectsPhq: true,
    gaps: [
      {
        id: "L1",
        title:
          "Peu de données longitudinales sur les obstacles numériques vécus dès la première session au collégial",
        evidenceNote:
          "Recension 2019–2025 : études majoritairement transversales en milieu universitaire.",
      },
      {
        id: "L2",
        title:
          "Faible compréhension des stratégies d'entraide entre pairs qui réduisent la détresse psychologique",
        evidenceNote:
          "Mécanismes d'appropriation peu documentés chez les étudiantes et étudiants de première génération.",
      },
      {
        id: "L3",
        title:
          "Absence d'indicateurs partagés entre les services d'aide psychosociale et les équipes enseignantes",
        evidenceNote:
          "Lacune signalée par trois cégeps partenaires lors des rencontres exploratoires.",
      },
    ],
    objectives: [
      {
        id: "O1",
        title:
          "Cartographier les obstacles numériques et de littératie académique au fil des deux premières sessions",
        gapIds: ["L1"],
      },
      {
        id: "O2",
        title:
          "Identifier les pratiques d'entraide entre pairs associées à un maintien du bien-être étudiant",
        gapIds: ["L2"],
      },
      {
        id: "O3",
        title:
          "Co-construire un guide d'orientation transférable pour les services aux étudiants",
        gapIds: ["L2"],
      },
    ],
    methods: [
      {
        id: "M1",
        title:
          "Volet quantitatif : questionnaire longitudinal à 3 temps de mesure (n = 360, 3 cégeps)",
        designNote: "Modèles mixtes longitudinaux et analyse d'attrition.",
        objectiveIds: ["O1"],
      },
      {
        id: "M2",
        title:
          "Volet qualitatif : 24 entretiens semi-dirigés et analyse thématique réflexive",
        designNote:
          "Double codage inter-juges sur 25 % du corpus, anonymisation locale.",
        objectiveIds: ["O2"],
      },
    ],
    deliverables: [
      {
        id: "E1",
        title:
          "Protocole CER, préenregistrement OSF et questionnaire T1 déployé dans 3 cégeps",
        methodIds: ["M1"],
        startYear: 1,
        startQuarter: 1,
        endYear: 1,
        endQuarter: 2,
      },
      {
        id: "E2",
        title:
          "Collectes T2–T3, jeu de données agrégé et article quantitatif soumis en libre accès",
        methodIds: ["M1"],
        startYear: 1,
        startQuarter: 3,
        endYear: 2,
        endQuarter: 4,
      },
    ],
    budgetLines: [
      {
        id: "B1",
        label:
          "Bourses & salaires PHQ (1 doctorante + 1 auxiliaire de maîtrise, 2 ans)",
        category: "phq",
        amount: 46000,
        linkedMethodIds: ["M1", "M2"],
        linkedObjectiveIds: ["O1", "O2"],
        justification:
          "Formation à la collecte longitudinale, au codage qualitatif et à la rédaction scientifique.",
      },
      {
        id: "B2",
        label:
          "Compensations des personnes participantes (360 questionnaires + 24 entretiens)",
        category: "fonctionnement",
        amount: 12800,
        linkedMethodIds: ["M1", "M2"],
        linkedObjectiveIds: [],
        justification: "Cartes-cadeaux de 20 $ par entretien et tirages pour T1–T3.",
      },
      {
        id: "B3",
        label: "Frais de libre accès (APC) et atelier de restitution dans les cégeps",
        category: "mobilisation",
        amount: 6500,
        linkedMethodIds: ["M1"],
        linkedObjectiveIds: ["O1"],
        justification: "Publication en libre accès et demi-journée de transfert.",
      },
      {
        id: "B4",
        label: "Déplacements internationaux & tablettes supplémentaires (non rattachés)",
        category: "deplacement",
        amount: 12500,
        linkedMethodIds: [],
        linkedObjectiveIds: [],
        justification: "Poste inséré sans lien explicite avec un volet ou un objectif.",
      },
    ],
  },
  en: {
    projectTitle:
      "Digital Support and Persistence Among First-Generation College Students",
    programPresetId: "crsh-dev",
    ceilingAmount: 75000,
    durationYears: 2,
    expectsPhq: true,
    gaps: [
      {
        id: "L1",
        title:
          "Scarce longitudinal evidence on digital and academic literacy barriers during the first college term",
        evidenceNote:
          "2019–2025 literature relies mostly on cross-sectional university samples.",
      },
      {
        id: "L2",
        title:
          "Limited understanding of peer-support practices that buffer psychological distress",
        evidenceNote:
          "Mechanisms of uptake remain under-documented among first-generation students.",
      },
      {
        id: "L3",
        title:
          "Lack of shared indicators between student counselling offices and teaching teams",
        evidenceNote:
          "Gap flagged by three partner colleges during exploratory consultations.",
      },
    ],
    objectives: [
      {
        id: "O1",
        title:
          "Map digital and academic literacy barriers across the first two academic terms",
        gapIds: ["L1"],
      },
      {
        id: "O2",
        title:
          "Identify peer-support practices associated with sustained student well-being",
        gapIds: ["L2"],
      },
      {
        id: "O3",
        title:
          "Co-design a transferable orientation toolkit for college student services",
        gapIds: ["L2"],
      },
    ],
    methods: [
      {
        id: "M1",
        title:
          "Quantitative stream: 3-wave longitudinal survey (n = 360 across 3 colleges)",
        designNote: "Linear mixed-effects models and attrition sensitivity checks.",
        objectiveIds: ["O1"],
      },
      {
        id: "M2",
        title:
          "Qualitative stream: 24 semi-structured interviews with reflexive thematic analysis",
        designNote:
          "Double coding on 25% of transcripts, local de-identification.",
        objectiveIds: ["O2"],
      },
    ],
    deliverables: [
      {
        id: "E1",
        title:
          "REB approval, OSF preregistration, and Wave 1 survey launch in 3 partner colleges",
        methodIds: ["M1"],
        startYear: 1,
        startQuarter: 1,
        endYear: 1,
        endQuarter: 2,
      },
      {
        id: "E2",
        title:
          "Waves 2–3 collection, aggregated dataset, and open-access quantitative manuscript",
        methodIds: ["M1"],
        startYear: 1,
        startQuarter: 3,
        endYear: 2,
        endQuarter: 4,
      },
    ],
    budgetLines: [
      {
        id: "B1",
        label: "HQP stipends & RA salaries (1 PhD + 1 Master's student, 2 years)",
        category: "phq",
        amount: 46000,
        linkedMethodIds: ["M1", "M2"],
        linkedObjectiveIds: ["O1", "O2"],
        justification:
          "Hands-on training in longitudinal survey management, qualitative coding, and publishing.",
      },
      {
        id: "B2",
        label: "Participant compensation (360 survey waves + 24 interviews)",
        category: "fonctionnement",
        amount: 12800,
        linkedMethodIds: ["M1", "M2"],
        linkedObjectiveIds: [],
        justification: "$20 gift cards per interview plus survey draw incentives.",
      },
      {
        id: "B3",
        label: "Open-access fees and campus knowledge-mobilization workshop",
        category: "mobilisation",
        amount: 6500,
        linkedMethodIds: ["M1"],
        linkedObjectiveIds: ["O1"],
        justification: "Open-access article processing and half-day feedback session.",
      },
      {
        id: "B4",
        label: "International travel & extra tablets (unlinked line)",
        category: "deplacement",
        amount: 12500,
        linkedMethodIds: [],
        linkedObjectiveIds: [],
        justification: "Added without linking to any method or objective.",
      },
    ],
  },
};

/**
 * Built-in Demo B: Clean, 100% structurally aligned proposal ready to export
 * (FRQSC Relève professorale — $45,000 / 3 years, 0 errors, 0 warnings).
 */
export const DEMO_PROJECT_ALIGNED: Record<Locale, GrantProject> = {
  fr: {
    projectTitle:
      "Trajectoires de soins primaires et littératie en santé des personnes aînées en région rurale",
    programPresetId: "frqsc-releve",
    ceilingAmount: 45000,
    durationYears: 3,
    expectsPhq: true,
    gaps: [
      {
        id: "L1",
        title:
          "Manque de mesures écologiques sur l'accès réel aux portails de santé chez les personnes aînées rurales",
        evidenceNote:
          "Les enquêtes existantes s'appuient surtout sur des panels urbains déjà connectés.",
      },
      {
        id: "L2",
        title:
          "Rôle encore peu documenté des personnes proches aidantes dans la médiation de l'information clinique",
        evidenceNote:
          "Lacune identifiée dans deux revues de la portée récentes (2023–2025).",
      },
    ],
    objectives: [
      {
        id: "O1",
        title:
          "Documenter les obstacles et facilitateurs d'usage des portails de soins primaires en milieu rural",
        gapIds: ["L1"],
      },
      {
        id: "O2",
        title:
          "Analyser les pratiques de médiation informationnelle des personnes proches aidantes",
        gapIds: ["L2"],
      },
      {
        id: "O3",
        title:
          "Produire des recommandations opérationnelles co-validées avec deux cliniques rurales et des organismes communautaires",
        gapIds: ["L1", "L2"],
      },
    ],
    methods: [
      {
        id: "M1",
        title:
          "Volet 1 : Enquête par questionnaire papier/téléphone auprès de 180 personnes aînées (2 MRC)",
        designNote:
          "Échantillonnage stratifié par âge et connectivité ; analyses descriptives et régressions logistiques.",
        objectiveIds: ["O1"],
      },
      {
        id: "M2",
        title:
          "Volet 2 : 20 entretiens dyadiques (personne aînée + proche aidante) transcrits hors ligne",
        designNote:
          "Analyse thématique inductive avec double codage (Kappa ≥ 0,75) et anonymisation locale.",
        objectiveIds: ["O1", "O2"],
      },
      {
        id: "M3",
        title:
          "Volet 3 : Deux ateliers délibératifs (méthode TRIAGE) réunissant cliniciens, aînés et organismes",
        designNote:
          "Hiérarchisation consensuelle de fiches-repères transférables en libre accès.",
        objectiveIds: ["O3"],
      },
    ],
    deliverables: [
      {
        id: "E1",
        title:
          "Approbation CER, Plan de gestion des données (PGD) et pré-test du questionnaire papier/téléphone",
        methodIds: ["M1"],
        startYear: 1,
        startQuarter: 1,
        endYear: 1,
        endQuarter: 2,
      },
      {
        id: "E2",
        title:
          "Collecte de l'enquête (n = 180) et dépôt des synthèses agrégées masquées sur Borealis",
        methodIds: ["M1"],
        startYear: 1,
        startQuarter: 3,
        endYear: 2,
        endQuarter: 1,
      },
      {
        id: "E3",
        title:
          "Réalisation des 20 entretiens dyadiques, double codage et soumission de l'article qualitatif",
        methodIds: ["M2"],
        startYear: 1,
        startQuarter: 4,
        endYear: 2,
        endQuarter: 4,
      },
      {
        id: "E4",
        title:
          "Ateliers délibératifs, trousse pratique en libre accès et webinaire régional de transfert",
        methodIds: ["M3"],
        startYear: 3,
        startQuarter: 1,
        endYear: 3,
        endQuarter: 4,
      },
    ],
    budgetLines: [
      {
        id: "B1",
        label:
          "PHQ : 1 bourse de maîtrise (2 ans) + auxiliaire de recherche au baccalauréat",
        category: "phq",
        amount: 24500,
        linkedMethodIds: ["M1", "M2", "M3"],
        linkedObjectiveIds: ["O1", "O2", "O3"],
        justification:
          "55 % du budget consacré à la formation étudiante sur les trois volets méthodologiques.",
      },
      {
        id: "B2",
        label:
          "Fonctionnement : impression/envoi postal des questionnaires et compensations entretiens",
        category: "fonctionnement",
        amount: 7200,
        linkedMethodIds: ["M1", "M2"],
        linkedObjectiveIds: ["O1", "O2"],
        justification:
          "Envois postaux préaffranchis (180×) et compensations de 30 $ par dyade.",
      },
      {
        id: "B3",
        label:
          "Déplacements terrain en régions rurales et participation au congrès de l'Acfas",
        category: "deplacement",
        amount: 5500,
        linkedMethodIds: ["M2", "M3"],
        linkedObjectiveIds: ["O2", "O3"],
        justification:
          "Déplacements dans les 2 MRC pour les entretiens/ateliers et diffusion étudiante.",
      },
      {
        id: "B4",
        label:
          "Mobilisation : logistique des 2 ateliers délibératifs, graphisme accessible et libre accès",
        category: "mobilisation",
        amount: 5200,
        linkedMethodIds: ["M3"],
        linkedObjectiveIds: ["O3"],
        justification:
          "Salle communautaire, mise en page gros caractères (trousse libre accès) et diffusion.",
      },
      {
        id: "B5",
        label:
          "Équipement : 2 enregistreurs audio chiffrés dédiés à la collecte hors ligne",
        category: "equipement",
        amount: 1800,
        linkedMethodIds: ["M2"],
        linkedObjectiveIds: ["O2"],
        justification:
          "Collecte audio locale sans nuage conforme aux engagements du protocole éthique.",
      },
    ],
  },
  en: {
    projectTitle:
      "Primary Care Pathways and Health Literacy Among Older Adults in Rural Regions",
    programPresetId: "frqsc-releve",
    ceilingAmount: 45000,
    durationYears: 3,
    expectsPhq: true,
    gaps: [
      {
        id: "L1",
        title:
          "Lack of ecological evidence on real-world patient portal access among rural older adults",
        evidenceNote:
          "Existing surveys predominantly sample already-connected urban panels.",
      },
      {
        id: "L2",
        title:
          "Under-documented role of family caregivers in mediating clinical health information",
        evidenceNote:
          "Knowledge gap highlighted in two recent scoping reviews (2023–2025).",
      },
    ],
    objectives: [
      {
        id: "O1",
        title:
          "Document barriers and facilitators to primary care portal use in rural settings",
        gapIds: ["L1"],
      },
      {
        id: "O2",
        title:
          "Analyze how family caregivers mediate clinical information with older adults",
        gapIds: ["L2"],
      },
      {
        id: "O3",
        title:
          "Co-validate actionable guidance with two rural clinics and community organizations",
        gapIds: ["L1", "L2"],
      },
    ],
    methods: [
      {
        id: "M1",
        title:
          "Stream 1: Paper/phone survey of 180 rural older adults across 2 regional counties",
        designNote:
          "Stratified sampling by age and connectivity; descriptive stats and logistic models.",
        objectiveIds: ["O1"],
      },
      {
        id: "M2",
        title:
          "Stream 2: 20 dyadic interviews (older adult + caregiver) transcribed offline",
        designNote:
          "Inductive thematic analysis with double coding (Kappa ≥ 0.75) and local de-identification.",
        objectiveIds: ["O1", "O2"],
      },
      {
        id: "M3",
        title:
          "Stream 3: Two deliberative workshops (TRIAGE) bringing together clinicians, seniors, and NGOs",
        designNote:
          "Consensus prioritization of open-access practice sheets.",
        objectiveIds: ["O3"],
      },
    ],
    deliverables: [
      {
        id: "E1",
        title:
          "REB approval, Data Management Plan (DMP), and paper/phone questionnaire pre-test",
        methodIds: ["M1"],
        startYear: 1,
        startQuarter: 1,
        endYear: 1,
        endQuarter: 2,
      },
      {
        id: "E2",
        title:
          "Survey collection (n = 180) and masked aggregate summary deposit on Borealis",
        methodIds: ["M1"],
        startYear: 1,
        startQuarter: 3,
        endYear: 2,
        endQuarter: 1,
      },
      {
        id: "E3",
        title:
          "20 dyadic interviews completed, double-coded, and qualitative manuscript submitted",
        methodIds: ["M2"],
        startYear: 1,
        startQuarter: 4,
        endYear: 2,
        endQuarter: 4,
      },
      {
        id: "E4",
        title:
          "Deliberative workshops, large-print open-access toolkit, and regional transfer webinar",
        methodIds: ["M3"],
        startYear: 3,
        startQuarter: 1,
        endYear: 3,
        endQuarter: 4,
      },
    ],
    budgetLines: [
      {
        id: "B1",
        label: "HQP: 1 Master's stipend (2 years) + undergraduate RA hours",
        category: "phq",
        amount: 24500,
        linkedMethodIds: ["M1", "M2", "M3"],
        linkedObjectiveIds: ["O1", "O2", "O3"],
        justification:
          "55% of budget dedicated to hands-on student training across all three streams.",
      },
      {
        id: "B2",
        label: "Operating: postal survey printing/mailouts and interview stipends",
        category: "fonctionnement",
        amount: 7200,
        linkedMethodIds: ["M1", "M2"],
        linkedObjectiveIds: ["O1", "O2"],
        justification:
          "Prepaid mailout kits (180×) and $30 stipends per dyadic interview.",
      },
      {
        id: "B3",
        label: "Travel: rural fieldwork trips and student conference presentation",
        category: "deplacement",
        amount: 5500,
        linkedMethodIds: ["M2", "M3"],
        linkedObjectiveIds: ["O2", "O3"],
        justification:
          "Regional mileage for interviews/workshops plus national student conference travel.",
      },
      {
        id: "B4",
        label:
          "Mobilization: 2 deliberative workshops, accessible layout, and open-access dissemination",
        category: "mobilisation",
        amount: 5200,
        linkedMethodIds: ["M3"],
        linkedObjectiveIds: ["O3"],
        justification:
          "Community venue, large-print open-access guide design, and regional webinar.",
      },
      {
        id: "B5",
        label: "Equipment: 2 encrypted offline audio recorders for fieldwork",
        category: "equipement",
        amount: 1800,
        linkedMethodIds: ["M2"],
        linkedObjectiveIds: ["O2"],
        justification:
          "Cloud-free local audio capture aligned with institutional ethics commitments.",
      },
    ],
  },
};

function escapeCsvCell(value: unknown): string {
  const s = String(value ?? "").replace(/\r?\n/g, " ");
  return /[",;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Generates a UTF-8 BOM Excel-ready CSV workbook combining:
 * 1) Alignment matrix rows (L -> O -> M -> E -> B)
 * 2) Complete budget table by category
 * 3) Deterministic pre-audit findings
 */
export function buildGrantMatrixCsv(
  project: GrantProject,
  audit: GrantAuditReport,
  locale: Locale
): string {
  const isEn = locale === "en";
  const sep = isEn ? "," : ";";
  const rows: string[][] = [];

  const preset = getPresetById(project.programPresetId);

  rows.push([
    isEn ? "Section" : "Section",
    isEn ? "Gap_ID" : "Lacune_ID",
    isEn ? "Knowledge_Gap" : "Lacune_connaissances",
    isEn ? "Objective_ID" : "Objectif_ID",
    isEn ? "Objective" : "Objectif",
    isEn ? "Methods_IDs" : "Methodes_IDs",
    isEn ? "Deliverables_Schedule" : "Livrables_Echeancier",
    isEn ? "Budget_IDs" : "Postes_Budget_IDs",
    isEn ? "Linked_Amount_CAD" : "Montant_Associe_CAD",
    isEn ? "Status" : "Statut",
  ]);

  for (const r of audit.alignmentRows) {
    rows.push([
      isEn ? "ALIGNMENT" : "ALIGNEMENT",
      r.gap?.id ?? "—",
      r.gap?.title ?? (isEn ? "(Unlinked objective)" : "(Objectif sans lacune)"),
      r.objective?.id ?? "—",
      r.objective?.title ?? (isEn ? "(No objective)" : "(Aucun objectif)"),
      r.methods.map((m) => `${m.id}: ${m.title}`).join(" | ") || "—",
      r.deliverables
        .map((d) => `${d.id} (${formatPeriodRange(d, locale)}): ${d.title}`)
        .join(" | ") || "—",
      r.budgetLines.map((b) => b.id).join(", ") || "—",
      String(Math.round(r.allocatedAmount)),
      r.hasDefect
        ? isEn
          ? "DEFECT"
          : "ANOMALIE"
        : isEn
          ? "ALIGNED"
          : "ALIGNE",
    ]);
  }

  // Blank separator row + Budget detail block
  rows.push([]);
  rows.push([
    isEn ? "BUDGET_SUMMARY" : "RESUME_BUDGET",
    isEn ? "Line_ID" : "Poste_ID",
    isEn ? "Category" : "Categorie",
    isEn ? "Label" : "Intitule",
    isEn ? "Amount_CAD" : "Montant_CAD",
    isEn ? "Linked_Methods" : "Methodes_Liees",
    isEn ? "Linked_Objectives" : "Objectifs_Lies",
    isEn ? "Justification" : "Justification",
    isEn ? "Program" : "Concours",
    isEn ? "Ceiling_CAD" : "Plafond_CAD",
  ]);

  for (const b of project.budgetLines) {
    rows.push([
      "BUDGET",
      b.id,
      getBudgetCategoryLabel(b.category, locale, true),
      b.label,
      String(Math.round(b.amount)),
      b.linkedMethodIds.join(", ") || "—",
      b.linkedObjectiveIds.join(", ") || "—",
      b.justification,
      preset.label[locale],
      String(Math.round(project.ceilingAmount)),
    ]);
  }

  rows.push([
    "TOTAL",
    "",
    `PHQ: ${audit.phqSharePct}%`,
    isEn ? "Total Requested Budget" : "Budget total demande",
    String(Math.round(audit.totalBudget)),
    "",
    "",
    `${isEn ? "Score" : "Score"}: ${audit.alignmentScore}% (${audit.errorCount} ${
      isEn ? "errors" : "erreurs"
    }, ${audit.warningCount} ${isEn ? "warnings" : "alertes"})`,
    `${project.durationYears} ${isEn ? "yrs" : "ans"}`,
    String(Math.round(project.ceilingAmount)),
  ]);

  if (audit.findings.length > 0) {
    rows.push([]);
    rows.push([
      isEn ? "PRE_AUDIT" : "PRE_AUDIT",
      isEn ? "Severity" : "Severite",
      isEn ? "Rule" : "Regle",
      isEn ? "Item" : "Element",
      isEn ? "Finding" : "Constat",
      isEn ? "Recommendation" : "Action_recommandee",
    ]);
    for (const f of audit.findings) {
      rows.push([
        "AUDIT",
        f.severity.toUpperCase(),
        f.ruleCode,
        f.itemId ?? f.target,
        f.title[locale],
        f.detail[locale],
      ]);
    }
  }

  return (
    "\uFEFF" +
    rows
      .map((row) => row.map(escapeCsvCell).join(sep))
      .join("\r\n")
  );
}

/**
 * Generates a full Markdown alignment matrix + deterministic pre-audit report.
 */
export function buildGrantMatrixMarkdown(
  project: GrantProject,
  audit: GrantAuditReport,
  locale: Locale
): string {
  const isEn = locale === "en";
  const preset = getPresetById(project.programPresetId);
  const lines: string[] = [];

  const readinessLabels: Record<AuditReadiness, Record<Locale, string>> = {
    incomplete: {
      fr: "Incomplet — un ou plusieurs piliers obligatoires sont vides",
      en: "Incomplete — one or more mandatory pillars are empty",
    },
    blocking: {
      fr: "Anomalies bloquantes détectées — corriger avant rédaction",
      en: "Blocking defects detected — resolve before drafting",
    },
    review: {
      fr: "Aucun blocage critique — points de vigilance à vérifier",
      en: "No blocking errors — warnings to review",
    },
    aligned: {
      fr: "Structure alignée (0 erreur, 0 alerte) — prête pour la rédaction",
      en: "Structurally aligned (0 errors, 0 warnings) — ready to draft",
    },
  };

  lines.push(
    `# ${
      isEn
        ? "Grant Alignment Matrix & Deterministic Pre-Audit (OT09)"
        : "Matrice d'alignement & pré-audit de demande de subvention (OT09)"
    }`,
    "",
    `- **${isEn ? "Project title" : "Titre du projet"} :** ${
      project.projectTitle.trim() || (isEn ? "(Untitled)" : "(Sans titre)")
    }`,
    `- **${isEn ? "Competition" : "Concours"} :** ${preset.label[locale]}`,
    `- **${isEn ? "Ceiling & duration" : "Plafond & durée"} :** ${formatCurrency(
      project.ceilingAmount,
      locale
    )} · ${project.durationYears} ${isEn ? "years" : "ans"}`,
    `- **${isEn ? "Total budget" : "Budget total"} :** ${formatCurrency(
      audit.totalBudget,
      locale
    )} (${audit.ceilingUsagePct} % ${isEn ? "of ceiling" : "du plafond"} · PHQ ${
      audit.phqSharePct
    } %)`,
    `- **${isEn ? "Structural alignment score" : "Score d'alignement structurel"} :** **${
      audit.alignmentScore
    } %** — ${readinessLabels[audit.readiness][locale]}`,
    `- **${isEn ? "Deterministic pre-audit" : "Pré-audit déterministe (0 IA)"} :** ${
      audit.errorCount
    } ${isEn ? "blocking error(s)" : "erreur(s) bloquante(s)"} · ${
      audit.warningCount
    } ${isEn ? "warning(s)" : "alerte(s)"}`,
    ""
  );

  lines.push(
    `## ${
      isEn ? "1. Deterministic Pre-Audit Findings" : "1. Constats du pré-audit déterministe"
    }`,
    ""
  );

  if (audit.findings.length === 0) {
    lines.push(
      isEn
        ? "- No structural defects detected across all 5 pillars."
        : "- Aucune anomalie structurelle détectée sur l'ensemble des 5 piliers."
    );
  } else {
    for (const f of audit.findings) {
      const tag =
        f.severity === "error"
          ? isEn
            ? "[BLOCKING]"
            : "[BLOQUANT]"
          : isEn
            ? "[WARNING]"
            : "[VIGILANCE]";
      lines.push(`- **${tag}** ${f.title[locale]} — ${f.detail[locale]}`);
    }
  }

  lines.push(
    "",
    `## ${
      isEn
        ? "2. Structural Alignment Matrix (Gaps → Objectives → Methods → Timeline → Budget)"
        : "2. Matrice d'alignement structurel (Lacunes → Objectifs → Méthodes → Échéancier → Budget)"
    }`,
    ""
  );

  const mdEsc = (s: string) => s.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

  lines.push(
    isEn
      ? "| Gap | Objective | Methods | Timeline Deliverables | Budget Lines |"
      : "| Lacune | Objectif | Méthodes | Livrables & échéancier | Postes budgétaires |",
    "| --- | --- | --- | --- | --- |"
  );

  if (audit.alignmentRows.length === 0) {
    lines.push(
      isEn
        ? "| — | — | — | — | — |"
        : "| — | — | — | — | — |"
    );
  } else {
    for (const r of audit.alignmentRows) {
      const gapCell = r.gap
        ? `**${r.gap.id}** ${mdEsc(r.gap.title)}`
        : isEn
          ? "_Unlinked_"
          : "_Aucune lacune_";
      const objCell = r.objective
        ? `**${r.objective.id}** ${mdEsc(r.objective.title)}`
        : isEn
          ? "_Missing objective_"
          : "_Aucun objectif_";
      const methCell =
        r.methods.length > 0
          ? r.methods.map((m) => `**${m.id}** ${mdEsc(m.title)}`).join("<br/>")
          : isEn
            ? "_Missing method_"
            : "_Aucune méthode_";
      const delivCell =
        r.deliverables.length > 0
          ? r.deliverables
              .map(
                (d) =>
                  `**${d.id}** (${formatPeriodRange(d, locale)}) ${mdEsc(d.title)}`
              )
              .join("<br/>")
          : isEn
            ? "_Unscheduled_"
            : "_Non planifié_";
      const budgetCell =
        r.budgetLines.length > 0
          ? `${r.budgetLines.map((b) => b.id).join(", ")} (${formatCurrency(
              r.allocatedAmount,
              locale
            )})`
          : "—";
      lines.push(
        `| ${gapCell} | ${objCell} | ${methCell} | ${delivCell} | ${budgetCell} |`
      );
    }
  }

  lines.push(
    "",
    `## ${isEn ? "3. Budget Breakdown & HQP" : "3. Ventilation budgétaire & PHQ"}`,
    "",
    isEn
      ? "| ID | Category | Line Item | Linked To | Amount |"
      : "| ID | Catégorie | Poste budgétaire | Rattachement | Montant |",
    "| --- | --- | --- | --- | ---: |"
  );

  for (const b of project.budgetLines) {
    const links = [...b.linkedMethodIds, ...b.linkedObjectiveIds].join(", ") || "—";
    lines.push(
      `| **${b.id}** | ${mdEsc(getBudgetCategoryLabel(b.category, locale, true))} | ${mdEsc(
        b.label
      )} | ${mdEsc(links)} | ${formatCurrency(b.amount, locale)} |`
    );
  }

  lines.push(
    `| | **${isEn ? "Total" : "Total"}** | PHQ : ${audit.phqSharePct} % (${formatCurrency(
      audit.phqAmount,
      locale
    )}) | ${isEn ? "Ceiling" : "Plafond"} : ${formatCurrency(
      project.ceilingAmount,
      locale
    )} | **${formatCurrency(audit.totalBudget, locale)}** |`,
    "",
    `---`,
    isEn
      ? "_Generated 100% locally in your browser with Pollinea Academy OT09 (zero AI, zero server upload)._"
      : "_Généré 100 % localement dans votre navigateur avec Pollinea Académie OT09 (sans IA, aucun téléversement)._"
  );

  return lines.join("\n");
}

export interface GrantMatrixJsonEnvelope {
  schema: "pollinea-ot09-grant-matrix-v1";
  exportedAt: string;
  project: GrantProject;
}

export function serializeGrantProjectJson(project: GrantProject): string {
  const envelope: GrantMatrixJsonEnvelope = {
    schema: "pollinea-ot09-grant-matrix-v1",
    exportedAt: new Date().toISOString(),
    project,
  };
  return JSON.stringify(envelope, null, 2);
}

const VALID_PRESET_IDS = new Set<ProgramPresetId>([
  "frqsc-releve",
  "crsh-dev",
  "crsh-savoir",
  "irsc-projet",
  "custom",
]);

const VALID_BUDGET_CATEGORIES = new Set<BudgetCategory>([
  "phq",
  "fonctionnement",
  "mobilisation",
  "equipement",
  "deplacement",
]);

function clampQuarter(v: unknown, fallback: Quarter = 1): Quarter {
  const n = Number(v);
  if (n === 1 || n === 2 || n === 3 || n === 4) return n;
  return fallback;
}

function clampPositiveInt(v: unknown, fallback: number, max = 10): number {
  const n = Math.floor(Number(v));
  if (!Number.isFinite(n) || n < 1) return fallback;
  return Math.min(max, n);
}

function toStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((item): item is string => typeof item === "string")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function parseGrantProjectJson(
  rawText: string
): { ok: true; project: GrantProject } | { ok: false; error: Record<Locale, string> } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error: {
        fr: "Fichier JSON invalide : impossible d'analyser la syntaxe.",
        en: "Invalid JSON file: unable to parse syntax.",
      },
    };
  }

  if (!parsed || typeof parsed !== "object") {
    return {
      ok: false,
      error: {
        fr: "Le fichier JSON ne contient pas d'objet de matrice valide.",
        en: "JSON file does not contain a valid grant matrix object.",
      },
    };
  }

  const root = parsed as Record<string, unknown>;
  const src =
    root.project && typeof root.project === "object"
      ? (root.project as Record<string, unknown>)
      : root;

  if (
    !Array.isArray(src.gaps) &&
    !Array.isArray(src.objectives) &&
    !Array.isArray(src.methods) &&
    !Array.isArray(src.deliverables) &&
    !Array.isArray(src.budgetLines)
  ) {
    return {
      ok: false,
      error: {
        fr: "Structure non reconnue : ce JSON ne semble pas provenir de la matrice OT09.",
        en: "Unrecognized structure: this JSON does not look like an OT09 matrix export.",
      },
    };
  }

  const presetId: ProgramPresetId =
    typeof src.programPresetId === "string" &&
    VALID_PRESET_IDS.has(src.programPresetId as ProgramPresetId)
      ? (src.programPresetId as ProgramPresetId)
      : "custom";

  const preset = getPresetById(presetId);

  const ceilingNum = Number(src.ceilingAmount);
  const ceilingAmount =
    Number.isFinite(ceilingNum) && ceilingNum >= 0
      ? Math.round(ceilingNum)
      : preset.defaultCeiling;

  const durationYears = clampPositiveInt(
    src.durationYears,
    preset.defaultDurationYears,
    10
  );

  const expectsPhq =
    typeof src.expectsPhq === "boolean" ? src.expectsPhq : preset.expectsPhq;

  const gaps: KnowledgeGap[] = Array.isArray(src.gaps)
    ? src.gaps.map((g, idx) => {
        const obj = (g && typeof g === "object" ? g : {}) as Record<string, unknown>;
        return {
          id:
            typeof obj.id === "string" && obj.id.trim()
              ? obj.id.trim()
              : `L${idx + 1}`,
          title: typeof obj.title === "string" ? obj.title : "",
          evidenceNote:
            typeof obj.evidenceNote === "string" ? obj.evidenceNote : "",
        };
      })
    : [];

  const objectives: GrantObjective[] = Array.isArray(src.objectives)
    ? src.objectives.map((o, idx) => {
        const obj = (o && typeof o === "object" ? o : {}) as Record<string, unknown>;
        return {
          id:
            typeof obj.id === "string" && obj.id.trim()
              ? obj.id.trim()
              : `O${idx + 1}`,
          title: typeof obj.title === "string" ? obj.title : "",
          gapIds: toStringArray(obj.gapIds),
        };
      })
    : [];

  const methods: GrantMethod[] = Array.isArray(src.methods)
    ? src.methods.map((m, idx) => {
        const obj = (m && typeof m === "object" ? m : {}) as Record<string, unknown>;
        return {
          id:
            typeof obj.id === "string" && obj.id.trim()
              ? obj.id.trim()
              : `M${idx + 1}`,
          title: typeof obj.title === "string" ? obj.title : "",
          designNote: typeof obj.designNote === "string" ? obj.designNote : "",
          objectiveIds: toStringArray(obj.objectiveIds),
        };
      })
    : [];

  const deliverables: TimelineDeliverable[] = Array.isArray(src.deliverables)
    ? src.deliverables.map((d, idx) => {
        const obj = (d && typeof d === "object" ? d : {}) as Record<string, unknown>;
        return {
          id:
            typeof obj.id === "string" && obj.id.trim()
              ? obj.id.trim()
              : `E${idx + 1}`,
          title: typeof obj.title === "string" ? obj.title : "",
          methodIds: toStringArray(obj.methodIds),
          startYear: clampPositiveInt(obj.startYear, 1, 10),
          startQuarter: clampQuarter(obj.startQuarter, 1),
          endYear: clampPositiveInt(obj.endYear, 1, 10),
          endQuarter: clampQuarter(obj.endQuarter, 4),
        };
      })
    : [];

  const budgetLines: BudgetLine[] = Array.isArray(src.budgetLines)
    ? src.budgetLines.map((b, idx) => {
        const obj = (b && typeof b === "object" ? b : {}) as Record<string, unknown>;
        const cat: BudgetCategory =
          typeof obj.category === "string" &&
          VALID_BUDGET_CATEGORIES.has(obj.category as BudgetCategory)
            ? (obj.category as BudgetCategory)
            : "fonctionnement";
        const amt = Number(obj.amount);
        return {
          id:
            typeof obj.id === "string" && obj.id.trim()
              ? obj.id.trim()
              : `B${idx + 1}`,
          label: typeof obj.label === "string" ? obj.label : "",
          category: cat,
          amount: Number.isFinite(amt) && amt >= 0 ? Math.round(amt) : 0,
          linkedMethodIds: toStringArray(obj.linkedMethodIds),
          linkedObjectiveIds: toStringArray(obj.linkedObjectiveIds),
          justification:
            typeof obj.justification === "string" ? obj.justification : "",
        };
      })
    : [];

  return {
    ok: true,
    project: {
      projectTitle:
        typeof src.projectTitle === "string" ? src.projectTitle : "",
      programPresetId: presetId,
      ceilingAmount,
      durationYears,
      expectsPhq,
      gaps,
      objectives,
      methods,
      deliverables,
      budgetLines,
    },
  };
}
