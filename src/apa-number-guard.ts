import type { Locale } from "./i18n.ts";

export type StatKind =
  | "p"
  | "t"
  | "F"
  | "r"
  | "chi2"
  | "df"
  | "M"
  | "SD"
  | "N"
  | "percent"
  | "d"
  | "beta"
  | "OR"
  | "CI"
  | "alpha"
  | "eta2"
  | "R2"
  | "z"
  | "number";

export type IssueSeverity = "error" | "warning" | "info";
export type IssueCategory = "apa" | "ghost";

export type IssueCode =
  | "P_EXACT_ZERO"
  | "P_OUT_OF_BOUNDS"
  | "R_OUT_OF_BOUNDS"
  | "ALPHA_OUT_OF_BOUNDS"
  | "BOUNDED_STAT_OVER_ONE"
  | "MISSING_DF"
  | "LEADING_ZERO_BOUNDED"
  | "INEXACT_P_THRESHOLD"
  | "INCONSISTENT_DECIMALS"
  | "MIXED_DECIMAL_SEPARATOR"
  | "UNMATCHED_NUMBER";

export interface ParsedNumericToken {
  raw: string;
  value: number;
  decimals: number;
  separator: "." | "," | null;
  hasLeadingZero: boolean;
}

export interface SourceNumberEntry {
  raw: string;
  value: number;
  location: string;
  rowLabel?: string;
  colLabel?: string;
  isLessThan?: boolean;
}

export interface ParsedSourceTable {
  format: "csv" | "tsv" | "json" | "empty";
  rowCount: number;
  columnCount: number;
  headers: string[];
  entries: SourceNumberEntry[];
  parseError?: string;
}

export interface ClosestCandidate {
  entry: SourceNumberEntry;
  diff: number;
  isTransposition: boolean;
}

export interface ExtractedStat {
  id: string;
  kind: StatKind;
  raw: string;
  start: number;
  end: number;
  operator?: string;
  dfRaw?: string;
  dfValues?: number[];
  values: ParsedNumericToken[];
  hasSourceCheck: boolean;
  matchStatus: "not_checked" | "matched" | "unmatched";
  matchedSources: SourceNumberEntry[];
  unmatchedValues: Array<{
    token: ParsedNumericToken;
    closest?: ClosestCandidate;
  }>;
  issueIds: string[];
}

export interface AuditIssue {
  id: string;
  code: IssueCode;
  category: IssueCategory;
  severity: IssueSeverity;
  statId?: string;
  start?: number;
  end?: number;
  excerpt: string;
  message: Record<Locale, string>;
  suggestion: Record<Locale, string>;
  closestCandidate?: {
    raw: string;
    location: string;
    isTransposition: boolean;
  };
}

export interface ApaAuditOptions {
  tolerance: number;
  enforceNoLeadingZero: boolean;
  checkStandaloneNumbers: boolean;
}

export interface ApaAuditReport {
  proseWordCount: number;
  extractedStats: ExtractedStat[];
  issues: AuditIssue[];
  apaIssues: AuditIssue[];
  ghostIssues: AuditIssue[];
  errorCount: number;
  warningCount: number;
  infoCount: number;
  sourceTable: ParsedSourceTable;
  checkedNumbersCount: number;
  matchedNumbersCount: number;
  unmatchedNumbersCount: number;
  consistencyRate: number | null;
  options: ApaAuditOptions;
}

export interface ApaHighlightSegment {
  text: string;
  kind: "plain" | "error" | "warning" | "ok";
  statId?: string;
  issueId?: string;
  label?: string;
}

export const DEMO_APA_SCENARIO: Record<
  Locale,
  { prose: string; sourceTable: string }
> = {
  fr: {
    prose: `Au total, N = 124 participants ont complété l'étude (n = 62 dans le groupe intervention ; n = 62 dans le groupe témoin). Au post-test, le score moyen du groupe intervention (M = 18,4, SD = 3,12) était significativement supérieur à celui du groupe témoin (M = 11,9, SD = 3,214), t(122) = 3,42, p = 0,000, d = 0,62, IC 95 % [1,18 ; 4,62].

L'analyse de variance mixte confirme un effet d'interaction Temps × Groupe significatif, F = 6,84, p = 0,041. Par ailleurs, la motivation initiale était positivement corrélée au score final dans le groupe témoin (r = ,44), tandis qu'une corrélation plus élevée est rapportée dans le groupe intervention (r = 1,12, p < ,05). La cohérence interne de l'échelle demeurait satisfaisante (α = 0,86).`,
    sourceTable: `Variable;Groupe;n;M;SD;t;df1;df2;F;p;d;r;IC_95_inf;IC_95_sup;alpha
Post_Test;Intervention;62;14,8;3,12;3,42;122;;;0,0002;0,62;0,48;1,18;4,62;0,86
Post_Test;Témoin;62;11,9;3,21;;;;;;;0,44;;;
Interaction_ANOVA;Total;124;;;;1;122;6,84;0,041;;;;;`,
  },
  en: {
    prose: `A total of N = 124 participants completed the trial (n = 62 in the intervention group; n = 62 in the control group). At post-test, the intervention group scored significantly higher (M = 18.4, SD = 3.12) than the control group (M = 11.9, SD = 3.214), t(122) = 3.42, p = 0.000, d = 0.62, 95% CI [1.18, 4.62].

The mixed ANOVA confirmed a significant Time × Group interaction, F = 6.84, p = 0.041. Baseline motivation correlated positively with post-test scores in the control group (r = .44), whereas a stronger association was reported in the intervention group (r = 1.12, p < .05). Internal consistency of the scale remained acceptable (α = 0.86).`,
    sourceTable: `Variable,Group,n,M,SD,t,df1,df2,F,p,d,r,CI_95_low,CI_95_high,alpha
Post_Test,Intervention,62,14.8,3.12,3.42,122,,,0.0002,0.62,0.48,1.18,4.62,0.86
Post_Test,Control,62,11.9,3.21,,,,,,,0.44,,,
Interaction_ANOVA,Total,124,,,,1,122,6.84,0.041,,,,,`,
  },
};

function normalizeMinus(s: string): string {
  return s.replace(/[−–]/g, "-");
}

function detectPreferCommaDecimal(text: string): boolean {
  const commaDec = (text.match(/(?:^|[\s(=<>≤≥\[;])[-−–]?\d*,\d{1,4}(?=$|[\s)\]%;.,])/g) ?? []).length;
  const dotDec = (text.match(/(?:^|[\s(=<>≤≥\[;])[-−–]?\d*\.\d{1,4}(?=$|[\s)\]%;.,])/g) ?? []).length;
  return commaDec > dotDec;
}

export function parseLocaleNumber(
  rawInput: string,
  preferCommaDecimal = false
): ParsedNumericToken | null {
  const raw = rawInput.trim();
  if (!raw) return null;

  let cleaned = normalizeMinus(raw).replace(/[\s\u00A0\u202F]/g, "");
  if (!/^[-+]?(?:\d+[.,]\d+|[.,]\d+|\d+(?:[.,]\d{3})*)$/.test(cleaned)) {
    return null;
  }

  let separator: "." | "," | null = null;
  const hasComma = cleaned.includes(",");
  const hasDot = cleaned.includes(".");

  if (hasComma && hasDot) {
    const lastComma = cleaned.lastIndexOf(",");
    const lastDot = cleaned.lastIndexOf(".");
    if (lastComma > lastDot) {
      separator = ",";
      cleaned = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      separator = ".";
      cleaned = cleaned.replace(/,/g, "");
    }
  } else if (hasComma) {
    const parts = cleaned.split(",");
    if (parts.length > 2) {
      // Multiple commas -> thousands separator (e.g. 1,234,567)
      separator = null;
      cleaned = cleaned.replace(/,/g, "");
    } else {
      const [intPart, fracPart] = parts;
      const absInt = intPart.replace(/^[-+]/, "");
      // Decide whether X,XXX is thousands separator or 3-decimal French number
      const looksLikeThousands =
        !preferCommaDecimal &&
        absInt.length >= 1 &&
        absInt !== "0" &&
        fracPart.length === 3 &&
        Number(absInt) >= 1;
      if (looksLikeThousands) {
        separator = null;
        cleaned = cleaned.replace(",", "");
      } else {
        separator = ",";
        cleaned = cleaned.replace(",", ".");
      }
    }
  } else if (hasDot) {
    const parts = cleaned.split(".");
    if (parts.length > 2) {
      separator = null;
      cleaned = cleaned.replace(/\./g, "");
    } else {
      separator = ".";
    }
  }

  const value = Number(cleaned);
  if (!Number.isFinite(value)) return null;

  const dotIdx = cleaned.indexOf(".");
  const decimals = dotIdx === -1 ? 0 : cleaned.length - dotIdx - 1;
  const hasLeadingZero = /^[-+]?0\.\d+/.test(cleaned);

  return {
    raw,
    value,
    decimals,
    separator,
    hasLeadingZero,
  };
}

function splitDelimitedLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

function detectDelimiter(lines: string[]): { delimiter: string; format: "tsv" | "csv" } {
  const sample = lines.slice(0, 8);
  const countsFor = (delim: string) =>
    sample.map((l) => splitDelimitedLine(l, delim).length - 1);

  const tabCounts = countsFor("\t");
  if (tabCounts.some((c) => c > 0)) return { delimiter: "\t", format: "tsv" };

  const semiCounts = countsFor(";");
  const semiTotal = semiCounts.reduce((a, b) => a + b, 0);
  const semiConsistent =
    semiCounts.length > 0 &&
    semiCounts[0] > 0 &&
    semiCounts.every((c) => c === semiCounts[0]);

  const commaCounts = countsFor(",");
  const commaTotal = commaCounts.reduce((a, b) => a + b, 0);

  if (semiConsistent || (semiTotal >= commaTotal && semiTotal > 0)) {
    return { delimiter: ";", format: "csv" };
  }
  return { delimiter: ",", format: "csv" };
}

function extractNumbersFromCell(
  cellRaw: string,
  preferComma: boolean
): Array<{ raw: string; value: number; isLessThan?: boolean }> {
  const trimmed = cellRaw.trim();
  if (!trimmed) return [];

  // Handle "< 0.001", "< .001", "< 0,001"
  const ltMatch = trimmed.match(/^[<≤]\s*([-−–]?(?:\d+[.,]\d+|[.,]\d+|\d+))\*?$/);
  if (ltMatch) {
    const parsed = parseLocaleNumber(ltMatch[1], preferComma);
    if (parsed) {
      return [{ raw: trimmed, value: parsed.value, isLessThan: true }];
    }
  }

  // Strip trailing significance stars and percentage sign
  const stripped = trimmed.replace(/\*+$/g, "").replace(/\s*%$/, "").trim();
  const direct = parseLocaleNumber(stripped, preferComma);
  if (direct) {
    return [{ raw: trimmed, value: direct.value }];
  }

  // Handle cells containing paired numbers like "14.8 (3.12)" or "[1.18, 4.62]"
  const results: Array<{ raw: string; value: number; isLessThan?: boolean }> = [];
  const numRegex = /[-−–]?(?:\d+[.,]\d+|[.,]\d+|\d+)/g;
  let m: RegExpExecArray | null;
  while ((m = numRegex.exec(trimmed)) !== null) {
    const parsed = parseLocaleNumber(m[0], preferComma);
    if (parsed) {
      results.push({ raw: m[0], value: parsed.value });
    }
  }
  return results;
}

export function parseSourceTable(rawInput: string): ParsedSourceTable {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      format: "empty",
      rowCount: 0,
      columnCount: 0,
      headers: [],
      entries: [],
    };
  }

  // 1. JSON mode
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const entries: SourceNumberEntry[] = [];
      const headersSet = new Set<string>();
      let rowCount = 0;

      const walk = (node: unknown, path: string, rowLabel?: string) => {
        if (typeof node === "number" && Number.isFinite(node)) {
          entries.push({
            raw: String(node),
            value: node,
            location: path || "value",
            rowLabel,
          });
          return;
        }
        if (typeof node === "string") {
          const extracted = extractNumbersFromCell(node, node.includes(",") && !node.includes("."));
          for (const item of extracted) {
            entries.push({
              raw: item.raw,
              value: item.value,
              location: path || "value",
              rowLabel,
              isLessThan: item.isLessThan,
            });
          }
          return;
        }
        if (Array.isArray(node)) {
          node.forEach((child, idx) => {
            if (child && typeof child === "object" && !Array.isArray(child)) {
              rowCount++;
              const rec = child as Record<string, unknown>;
              const labelCandidate =
                rec.label ?? rec.name ?? rec.variable ?? rec.group ?? rec.groupe ?? rec.id;
              const nextRowLabel =
                typeof labelCandidate === "string" ? labelCandidate : `Row ${idx + 1}`;
              walk(child, nextRowLabel, nextRowLabel);
            } else {
              walk(child, path ? `${path}[${idx}]` : `[${idx}]`, rowLabel);
            }
          });
          return;
        }
        if (node && typeof node === "object") {
          const rec = node as Record<string, unknown>;
          // Special support for tabular D130 JSON { headers: [...], rows: [[...]] }
          if (Array.isArray(rec.headers) && Array.isArray(rec.rows)) {
            const hdrs = rec.headers.map(String);
            hdrs.forEach((h) => headersSet.add(h));
            rec.rows.forEach((r, rIdx) => {
              rowCount++;
              if (Array.isArray(r)) {
                const rLabel =
                  typeof r[0] === "string" && !parseLocaleNumber(r[0])
                    ? r[0]
                    : `Row ${rIdx + 1}`;
                r.forEach((cell, cIdx) => {
                  const colName = hdrs[cIdx] ?? `Col ${cIdx + 1}`;
                  walk(cell, `${rLabel} · ${colName}`, rLabel);
                });
              } else {
                walk(r, `Row ${rIdx + 1}`);
              }
            });
            return;
          }
          for (const [k, v] of Object.entries(rec)) {
            headersSet.add(k);
            walk(v, path ? `${path} · ${k}` : k, rowLabel);
          }
        }
      };

      walk(parsed, "");
      return {
        format: "json",
        rowCount: rowCount || 1,
        columnCount: headersSet.size,
        headers: Array.from(headersSet),
        entries,
      };
    } catch {
      return {
        format: "json",
        rowCount: 0,
        columnCount: 0,
        headers: [],
        entries: [],
        parseError: "INVALID_JSON",
      };
    }
  }

  // 2. CSV / TSV mode
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return {
      format: "empty",
      rowCount: 0,
      columnCount: 0,
      headers: [],
      entries: [],
    };
  }

  const { delimiter, format } = detectDelimiter(lines);
  const preferComma = delimiter !== "," && detectPreferCommaDecimal(trimmed);
  const grid = lines.map((line) => splitDelimitedLine(line, delimiter));
  const maxCols = grid.reduce((m, row) => Math.max(m, row.length), 0);

  // Check if first row looks like headers (majority non-numeric cells)
  const firstRow = grid[0];
  const numericInFirstRow = firstRow.filter(
    (c) => parseLocaleNumber(c, preferComma) !== null
  ).length;
  const hasHeaders =
    grid.length > 1 && numericInFirstRow < Math.ceil(firstRow.length / 2);

  const headers = hasHeaders
    ? firstRow.map((h, i) => h || `Col ${i + 1}`)
    : Array.from({ length: maxCols }, (_, i) => `Col ${i + 1}`);

  const dataRows = hasHeaders ? grid.slice(1) : grid;
  const entries: SourceNumberEntry[] = [];

  dataRows.forEach((row, rIdx) => {
    const labelParts: string[] = [];
    for (let c = 0; c < Math.min(2, row.length); c++) {
      if (row[c] && parseLocaleNumber(row[c], preferComma) === null) {
        labelParts.push(row[c]);
      }
    }
    const rowLabel =
      labelParts.length > 0 ? labelParts.join(" / ") : `L${rIdx + 1}`;

    row.forEach((cell, cIdx) => {
      const colLabel = headers[cIdx] ?? `Col ${cIdx + 1}`;
      const extracted = extractNumbersFromCell(cell, preferComma);
      for (const item of extracted) {
        entries.push({
          raw: item.raw,
          value: item.value,
          location: `${rowLabel} · ${colLabel}`,
          rowLabel,
          colLabel,
          isLessThan: item.isLessThan,
        });
      }
    });
  });

  return {
    format,
    rowCount: dataRows.length,
    columnCount: maxCols,
    headers,
    entries,
  };
}

interface RawSpanCandidate {
  kind: StatKind;
  start: number;
  end: number;
  raw: string;
  operator?: string;
  dfRaw?: string;
  dfValues?: number[];
  rawValues: string[];
  hasSourceCheck: boolean;
}

function isDigitTransposition(aRaw: string, bRaw: string): boolean {
  const norm = (s: string) =>
    normalizeMinus(s).replace(",", ".").replace(/^[-+]/, "").trim();
  const a = norm(aRaw);
  const b = norm(bRaw);
  if (a === b || a.length !== b.length || a.length < 2) return false;
  if (a.indexOf(".") !== b.indexOf(".")) return false;
  const aDigits = a.replace(".", "").split("").sort().join("");
  const bDigits = b.replace(".", "").split("").sort().join("");
  return aDigits === bDigits;
}

const STRUCTURAL_LABEL_BEFORE =
  /(?:tableau|table|tab\.?|figure|fig\.?|section|chapitre|chapter|apa|phase|étape|step|modèle|model|groupe|group|étude|study|expérience|experiment|hypothèse|hypothesis|item|critère|criterion|niveau|level|vague|wave|version|n°|no\.?|pp?\.?)\s*$/i;

function shouldIgnoreStandaloneNumber(
  prose: string,
  start: number,
  end: number,
  token: ParsedNumericToken
): boolean {
  const before = prose.slice(Math.max(0, start - 28), start);
  const after = prose.slice(end, Math.min(prose.length, end + 12));

  if (STRUCTURAL_LABEL_BEFORE.test(before)) return true;

  // Ignore 4-digit calendar years (1900-2099)
  if (
    token.decimals === 0 &&
    token.value >= 1900 &&
    token.value <= 2099
  ) {
    return true;
  }

  // Ignore small narrative integers 0..9 without decimals (e.g., "2 groupes", "3 étapes")
  if (token.decimals === 0 && Math.abs(token.value) < 10) {
    return true;
  }

  // Ignore confidence level mentions like "95 %" / "95%" right before CI/IC
  if (
    (token.value === 90 || token.value === 95 || token.value === 99) &&
    /^\s*%?\s*(?:CI|IC)\b/i.test(after)
  ) {
    return true;
  }

  return false;
}

function extractAllStats(
  prose: string,
  checkStandaloneNumbers: boolean
): ExtractedStat[] {
  const preferComma = detectPreferCommaDecimal(prose);
  const occupied: Array<[number, number]> = [];
  const candidates: RawSpanCandidate[] = [];

  const overlaps = (start: number, end: number) =>
    occupied.some(([s, e]) => start < e && end > s);

  const claim = (cand: RawSpanCandidate) => {
    if (overlaps(cand.start, cand.end)) return;
    occupied.push([cand.start, cand.end]);
    candidates.push(cand);
  };

  const NUM = "[-−–]?(?:\\d+[.,]\\d+|[.,]\\d+|\\d+)";
  const OP = "([=<>≤≥])";

  // 1. Confidence Intervals: 95% CI [1.18, 4.62] / IC 95 % [1,18 ; 4,62]
  {
    const re = new RegExp(
      `(?:9[059]\\s*%\\s*)?(?:\\bCI\\b|\\bIC\\b)(?:\\s*9[059]\\s*%)?\\s*(?:=|:)?\\s*[\\[\\(]\\s*(${NUM})\\s*(?:;|,|\\bà\\b|\\bto\\b|–)\\s*(${NUM})\\s*[\\]\\)]`,
      "gi"
    );
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      claim({
        kind: "CI",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        rawValues: [m[1], m[2]],
        hasSourceCheck: true,
      });
    }
  }

  // 2. F-statistic with 2 dfs: F(1, 122) = 6.84
  {
    const re = new RegExp(
      `\\bF\\s*\\(\\s*(\\d+(?:[.,]\\d+)?)\\s*[,;]\\s*(\\d+(?:[.,]\\d+)?)\\s*\\)\\s*${OP}\\s*(${NUM})`,
      "g"
    );
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      const df1 = parseLocaleNumber(m[1], preferComma);
      const df2 = parseLocaleNumber(m[2], preferComma);
      claim({
        kind: "F",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[3],
        dfRaw: `${m[1]}, ${m[2]}`,
        dfValues: [df1?.value, df2?.value].filter(
          (v): v is number => typeof v === "number"
        ),
        rawValues: [m[4], m[1], m[2]],
        hasSourceCheck: true,
      });
    }
  }

  // 3. F-statistic with 1 df (malformed APA!)
  {
    const re = new RegExp(
      `\\bF\\s*\\(\\s*(\\d+(?:[.,]\\d+)?)\\s*\\)\\s*${OP}\\s*(${NUM})`,
      "g"
    );
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      const df1 = parseLocaleNumber(m[1], preferComma);
      claim({
        kind: "F",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[2],
        dfRaw: m[1],
        dfValues: df1 ? [df1.value] : [],
        rawValues: [m[3], m[1]],
        hasSourceCheck: true,
      });
    }
  }

  // 4. F-statistic without df (malformed APA!)
  {
    const re = new RegExp(`\\bF\\s*${OP}\\s*(${NUM})`, "g");
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      claim({
        kind: "F",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[1],
        rawValues: [m[2]],
        hasSourceCheck: true,
      });
    }
  }

  // 5. t-statistic with df: t(122) = 3.42
  {
    const re = new RegExp(
      `\\bt\\s*\\(\\s*(\\d+(?:[.,]\\d+)?)\\s*\\)\\s*${OP}\\s*(${NUM})`,
      "g"
    );
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      const df1 = parseLocaleNumber(m[1], preferComma);
      claim({
        kind: "t",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[2],
        dfRaw: m[1],
        dfValues: df1 ? [df1.value] : [],
        rawValues: [m[3], m[1]],
        hasSourceCheck: true,
      });
    }
  }

  // 6. t-statistic without df
  {
    const re = new RegExp(`\\bt\\s*${OP}\\s*(${NUM})`, "g");
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      claim({
        kind: "t",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[1],
        rawValues: [m[2]],
        hasSourceCheck: true,
      });
    }
  }

  // 7. Chi-square with optional df & N
  {
    const re = new RegExp(
      `(?:χ²|χ2|\\bchi2\\b|\\bchi-2\\b|\\bX²)\\s*(?:\\(\\s*(\\d+(?:[.,]\\d+)?)(?:\\s*[,;]\\s*[Nn]\\s*=\\s*(\\d+))?\\s*\\))?\\s*${OP}\\s*(${NUM})`,
      "gi"
    );
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      const df1 = m[1] ? parseLocaleNumber(m[1], preferComma) : null;
      const vals = [m[4]];
      if (m[1]) vals.push(m[1]);
      if (m[2]) vals.push(m[2]);
      claim({
        kind: "chi2",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[3],
        dfRaw: m[1],
        dfValues: df1 ? [df1.value] : undefined,
        rawValues: vals,
        hasSourceCheck: true,
      });
    }
  }

  // 8. Correlation r (with optional df)
  {
    const re = new RegExp(
      `\\br(?:_?[sp])?\\s*(?:\\(\\s*(\\d+)\\s*\\))?\\s*${OP}\\s*(${NUM})`,
      "g"
    );
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      const df1 = m[1] ? parseLocaleNumber(m[1], preferComma) : null;
      const vals = [m[3]];
      if (m[1]) vals.push(m[1]);
      claim({
        kind: "r",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[2],
        dfRaw: m[1],
        dfValues: df1 ? [df1.value] : undefined,
        rawValues: vals,
        hasSourceCheck: true,
      });
    }
  }

  // 9. p-value
  {
    const re = new RegExp(`\\bp\\s*${OP}\\s*(${NUM})`, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      claim({
        kind: "p",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[1],
        rawValues: [m[2]],
        hasSourceCheck: true,
      });
    }
  }

  // 10. Cronbach's alpha
  {
    const re = new RegExp(`(?:α|\\balpha\\b)\\s*${OP}\\s*(${NUM})`, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      claim({
        kind: "alpha",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[1],
        rawValues: [m[2]],
        hasSourceCheck: true,
      });
    }
  }

  // 11. Variance explained (R² / η²)
  {
    const re = new RegExp(`(?:R²|R2|ηp²|η²|\\b(?:eta2|eta\\^2)\\b)\\s*${OP}\\s*(${NUM})`, "gi");
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      const isR2 = /^r/i.test(m[0]);
      claim({
        kind: isR2 ? "R2" : "eta2",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        operator: m[1],
        rawValues: [m[2]],
        hasSourceCheck: true,
      });
    }
  }

  // 12. Effect sizes: d, beta/β, OR, z
  {
    const specs: Array<{ kind: StatKind; pattern: RegExp }> = [
      { kind: "d", pattern: new RegExp(`\\b(?:Cohen(?:'s)?\\s+)?d\\s*${OP}\\s*(${NUM})`, "g") },
      { kind: "beta", pattern: new RegExp(`(?:β|\\bbeta\\b)\\s*${OP}\\s*(${NUM})`, "gi") },
      { kind: "OR", pattern: new RegExp(`\\bOR\\s*${OP}\\s*(${NUM})`, "g") },
      { kind: "z", pattern: new RegExp(`\\bz\\s*${OP}\\s*(${NUM})`, "g") },
    ];
    for (const spec of specs) {
      let m: RegExpExecArray | null;
      while ((m = spec.pattern.exec(prose)) !== null) {
        claim({
          kind: spec.kind,
          start: m.index,
          end: m.index + m[0].length,
          raw: m[0],
          operator: m[1],
          rawValues: [m[2]],
          hasSourceCheck: true,
        });
      }
    }
  }

  // 13. Descriptives: M, SD/ÉT/ET, N/n, df/dl
  {
    const specs: Array<{ kind: StatKind; pattern: RegExp }> = [
      { kind: "M", pattern: new RegExp(`\\bM\\s*=\\s*(${NUM})`, "g") },
      { kind: "SD", pattern: new RegExp(`\\b(?:SD|ÉT|ET)\\s*=\\s*(${NUM})`, "g") },
      { kind: "N", pattern: /\b[Nn]\s*=\s*(\d+(?:[\s\u00A0,]\d{3})*|\d+)/g },
      { kind: "df", pattern: /\b(?:df|dl|ddl)\s*=\s*(\d+(?:[.,]\d+)?)/gi },
    ];
    for (const spec of specs) {
      let m: RegExpExecArray | null;
      while ((m = spec.pattern.exec(prose)) !== null) {
        claim({
          kind: spec.kind,
          start: m.index,
          end: m.index + m[0].length,
          raw: m[0],
          operator: "=",
          rawValues: [m[1]],
          hasSourceCheck: true,
        });
      }
    }
  }

  // 14. Percentages
  {
    const re = new RegExp(`(${NUM})\\s*%`, "g");
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      const parsed = parseLocaleNumber(m[1], preferComma);
      if (!parsed) continue;
      if (shouldIgnoreStandaloneNumber(prose, m.index, m.index + m[0].length, parsed)) {
        continue;
      }
      claim({
        kind: "percent",
        start: m.index,
        end: m.index + m[0].length,
        raw: m[0],
        rawValues: [m[1]],
        hasSourceCheck: true,
      });
    }
  }

  // 15. Optional standalone quantitative numbers in prose
  if (checkStandaloneNumbers) {
    const re = /(?<![\p{L}\d.,])([-−–]?(?:\d+[.,]\d+|\d+))(?![\p{L}\d.,])/gu;
    let m: RegExpExecArray | null;
    while ((m = re.exec(prose)) !== null) {
      const start = m.index;
      const end = start + m[0].length;
      if (overlaps(start, end)) continue;
      const parsed = parseLocaleNumber(m[1], preferComma);
      if (!parsed) continue;
      if (shouldIgnoreStandaloneNumber(prose, start, end, parsed)) continue;
      claim({
        kind: "number",
        start,
        end,
        raw: m[0],
        rawValues: [m[1]],
        hasSourceCheck: true,
      });
    }
  }

  candidates.sort((a, b) => a.start - b.start);

  return candidates.map((cand, idx) => {
    const values = cand.rawValues
      .map((rv) => parseLocaleNumber(rv, preferComma))
      .filter((t): t is ParsedNumericToken => t !== null);

    return {
      id: `stat-${idx + 1}`,
      kind: cand.kind,
      raw: cand.raw,
      start: cand.start,
      end: cand.end,
      operator: cand.operator,
      dfRaw: cand.dfRaw,
      dfValues: cand.dfValues,
      values,
      hasSourceCheck: cand.hasSourceCheck && values.length > 0,
      matchStatus: "not_checked",
      matchedSources: [],
      unmatchedValues: [],
      issueIds: [],
    };
  });
}

function hasAdjacentDf(prose: string, start: number, end: number): boolean {
  const windowText = prose.slice(
    Math.max(0, start - 28),
    Math.min(prose.length, end + 28)
  );
  return /\b(?:df|dl|ddl)\s*=\s*\d+/i.test(windowText);
}

function matchValueAgainstSource(
  stat: ExtractedStat,
  token: ParsedNumericToken,
  isPrimaryValue: boolean,
  entries: SourceNumberEntry[],
  tolerance: number
): { matched?: SourceNumberEntry; closest?: ClosestCandidate } {
  // Special case: p < .001 / p < .01 / p < .05 satisfied by any source p-value below threshold
  if (
    stat.kind === "p" &&
    isPrimaryValue &&
    (stat.operator === "<" || stat.operator === "≤")
  ) {
    const thresholdMatch = entries.find(
      (e) =>
        Math.abs(e.value - token.value) <= tolerance ||
        (e.isLessThan && e.value <= token.value + 1e-9) ||
        (e.value >= 0 &&
          e.value < token.value &&
          /(?:^|[\s·_/])p(?:$|[\s·_/])|sig|pval/i.test(e.colLabel ?? e.location))
    );
    if (thresholdMatch) return { matched: thresholdMatch };

    // Also allow any very small positive number < 0.001 when prose says p < .001
    if (token.value <= 0.0011) {
      const smallMatch = entries.find((e) => e.value >= 0 && e.value < token.value);
      if (smallMatch) return { matched: smallMatch };
    }
  }

  let bestClosest: ClosestCandidate | undefined;

  for (const entry of entries) {
    const diff = Math.abs(entry.value - token.value);
    if (diff <= tolerance + 1e-9) {
      return { matched: entry };
    }

    // Percentage <-> proportion match (e.g., 48% vs 0.48)
    if (stat.kind === "percent") {
      const propDiff = Math.abs(entry.value - token.value / 100);
      if (propDiff <= tolerance / 100 + 1e-9) {
        return { matched: entry };
      }
    }

    const transposed = isDigitTransposition(token.raw, entry.raw);
    if (
      !bestClosest ||
      (transposed && !bestClosest.isTransposition) ||
      (transposed === bestClosest.isTransposition && diff < bestClosest.diff)
    ) {
      bestClosest = { entry, diff, isTransposition: transposed };
    }
  }

  return { closest: bestClosest };
}

export function runApaNumberAudit(
  prose: string,
  sourceTableRaw: string,
  partialOptions?: Partial<ApaAuditOptions>
): ApaAuditReport {
  const options: ApaAuditOptions = {
    tolerance: Math.max(0, partialOptions?.tolerance ?? 0.01),
    enforceNoLeadingZero: partialOptions?.enforceNoLeadingZero ?? true,
    checkStandaloneNumbers: partialOptions?.checkStandaloneNumbers ?? true,
  };

  const proseWordCount = (prose.match(/[\p{L}\p{N}]+/gu) ?? []).length;
  const sourceTable = parseSourceTable(sourceTableRaw);
  const extractedStats = extractAllStats(prose, options.checkStandaloneNumbers);
  const issues: AuditIssue[] = [];
  let issueCounter = 0;

  const pushIssue = (
    item: Omit<AuditIssue, "id">,
    stat?: ExtractedStat
  ) => {
    issueCounter++;
    const id = `issue-${issueCounter}`;
    issues.push({ id, ...item });
    if (stat) {
      stat.issueIds.push(id);
    }
  };

  // --- Phase 1: Per-statistic APA 7 validation ---
  const separatorsUsed = new Set<"." | ",">();
  const familyDecimals = new Map<
    string,
    Array<{ decimals: number; raw: string; stat: ExtractedStat }>
  >();

  for (const stat of extractedStats) {
    const primary = stat.values[0];
    if (!primary) continue;

    for (const v of stat.values) {
      if (v.separator) separatorsUsed.add(v.separator);
    }

    // Record decimals for consistency check
    if (
      stat.kind === "M" ||
      stat.kind === "SD" ||
      stat.kind === "t" ||
      stat.kind === "F" ||
      stat.kind === "r" ||
      stat.kind === "d" ||
      (stat.kind === "p" && stat.operator === "=")
    ) {
      const familyKey =
        stat.kind === "M" || stat.kind === "SD" ? "M_SD" : stat.kind;
      const list = familyDecimals.get(familyKey) ?? [];
      list.push({ decimals: primary.decimals, raw: stat.raw, stat });
      familyDecimals.set(familyKey, list);
    }

    // Rule 1: p-value checks
    if (stat.kind === "p") {
      if (
        primary.value === 0 &&
        (stat.operator === "=" || stat.operator === "≤")
      ) {
        pushIssue(
          {
            code: "P_EXACT_ZERO",
            category: "apa",
            severity: "error",
            statId: stat.id,
            start: stat.start,
            end: stat.end,
            excerpt: stat.raw,
            message: {
              fr: `Valeur p impossible (« ${stat.raw} ») : une probabilité statistique exacte ne peut jamais être égale à zéro.`,
              en: `Impossible p-value (“${stat.raw}”): an exact statistical probability can never equal zero.`,
            },
            suggestion: {
              fr: `Remplacez par « p < ,001 » (ou « p < 0,001 » selon votre revue francophone).`,
              en: `Replace with “p < .001” per APA 7 (§6.36).`,
            },
          },
          stat
        );
      } else if (primary.value > 1 || primary.value < 0) {
        pushIssue(
          {
            code: "P_OUT_OF_BOUNDS",
            category: "apa",
            severity: "error",
            statId: stat.id,
            start: stat.start,
            end: stat.end,
            excerpt: stat.raw,
            message: {
              fr: `Valeur p hors bornes (« ${stat.raw} ») : p doit être strictement compris entre 0 et 1.`,
              en: `Out-of-bounds p-value (“${stat.raw}”): p must lie between 0 and 1.`,
            },
            suggestion: {
              fr: `Vérifiez la colonne p dans votre sortie statistique (ex. confusion avec t, F ou un pourcentage).`,
              en: `Verify the p column in your statistical output (check for a typo or swapped column).`,
            },
          },
          stat
        );
      } else if (
        (stat.operator === "<" || stat.operator === "≤") &&
        primary.value > 0.0011 &&
        primary.value <= 0.051
      ) {
        pushIssue(
          {
            code: "INEXACT_P_THRESHOLD",
            category: "apa",
            severity: "info",
            statId: stat.id,
            start: stat.start,
            end: stat.end,
            excerpt: stat.raw,
            message: {
              fr: `Seuil p imprécis (« ${stat.raw} ») : la norme APA 7 recommande la valeur exacte plutôt qu'un seuil.`,
              en: `Threshold p-value (“${stat.raw}”): APA 7 (§6.36) recommends reporting exact p-values.`,
            },
            suggestion: {
              fr: `Indiquez la valeur exacte à 2 ou 3 décimales (ex. p = ,034) et réservez l'inégalité à p < ,001.`,
              en: `Report the exact p-value to 2 or 3 decimal places (e.g., p = .034), reserving inequalities for p < .001.`,
            },
          },
          stat
        );
      }
    }

    // Rule 2: |r| > 1
    if (stat.kind === "r" && Math.abs(primary.value) > 1) {
      pushIssue(
        {
          code: "R_OUT_OF_BOUNDS",
          category: "apa",
          severity: "error",
          statId: stat.id,
          start: stat.start,
          end: stat.end,
          excerpt: stat.raw,
          message: {
            fr: `Corrélation impossible (« ${stat.raw} ») : un coefficient r doit être compris entre -1 et +1.`,
            en: `Impossible correlation (“${stat.raw}”): a correlation coefficient r must lie between -1 and +1.`,
          },
          suggestion: {
            fr: `Vérifiez la virgule décimale ou la valeur exacte dans votre matrice de corrélations source.`,
            en: `Check for a misplaced decimal point or transcription error in your correlation matrix.`,
          },
        },
        stat
      );
    }

    // Rule 3: Cronbach's alpha out of bounds
    if (stat.kind === "alpha" && (primary.value > 1 || primary.value < 0)) {
      pushIssue(
        {
          code: "ALPHA_OUT_OF_BOUNDS",
          category: "apa",
          severity: "error",
          statId: stat.id,
          start: stat.start,
          end: stat.end,
          excerpt: stat.raw,
          message: {
            fr: `Alpha de Cronbach hors bornes (« ${stat.raw} ») : α ne peut pas dépasser 1 (et un α < 0 signale un codage inversé).`,
            en: `Cronbach's alpha out of bounds (“${stat.raw}”): α cannot exceed 1 (negative α signals reverse-coding issues).`,
          },
          suggestion: {
            fr: `Revérifiez la sortie de fidélité et le sens des items inversés.`,
            en: `Recheck your reliability output and reverse-coded items.`,
          },
        },
        stat
      );
    }

    // Rule 4: R² / η² out of [0, 1]
    if (
      (stat.kind === "R2" || stat.kind === "eta2") &&
      (primary.value > 1 || primary.value < 0)
    ) {
      pushIssue(
        {
          code: "BOUNDED_STAT_OVER_ONE",
          category: "apa",
          severity: "error",
          statId: stat.id,
          start: stat.start,
          end: stat.end,
          excerpt: stat.raw,
          message: {
            fr: `Proportion de variance impossible (« ${stat.raw} ») : la valeur doit être comprise entre 0 et 1.`,
            en: `Impossible variance proportion (“${stat.raw}”): value must be between 0 and 1.`,
          },
          suggestion: {
            fr: `Exprimez cette statistique en proportion (0 à 1) plutôt qu'en pourcentage.`,
            en: `Report this proportion between 0 and 1 rather than as a percentage.`,
          },
        },
        stat
      );
    }

    // Rule 5: Leading zero on bounded stats (p, r, α, R², η²)
    if (
      options.enforceNoLeadingZero &&
      (stat.kind === "p" ||
        stat.kind === "r" ||
        stat.kind === "alpha" ||
        stat.kind === "R2" ||
        stat.kind === "eta2") &&
      primary.hasLeadingZero &&
      primary.value !== 0 &&
      Math.abs(primary.value) < 1
    ) {
      const strippedSuggestion = stat.raw.replace(/(-?)0([.,]\d+)/, "$1$2");
      pushIssue(
        {
          code: "LEADING_ZERO_BOUNDED",
          category: "apa",
          severity: "warning",
          statId: stat.id,
          start: stat.start,
          end: stat.end,
          excerpt: stat.raw,
          message: {
            fr: `Zéro initial sur une statistique bornée à 1 (« ${stat.raw} ») : la norme APA 7 (§6.36) omet le zéro avant la décimale.`,
            en: `Leading zero on a statistic bounded by ±1 (“${stat.raw}”): APA 7 (§6.36) omits the leading zero.`,
          },
          suggestion: {
            fr: `Écrivez « ${strippedSuggestion} » en APA 7 strict (note : certaines revues francophones tolèrent le « 0, »).`,
            en: `Write “${strippedSuggestion}” per APA 7 (§6.36).`,
          },
        },
        stat
      );
    }

    // Rule 6: Missing df on t, F, chi2
    if (stat.kind === "t" && !stat.dfRaw && !hasAdjacentDf(prose, stat.start, stat.end)) {
      pushIssue(
        {
          code: "MISSING_DF",
          category: "apa",
          severity: "error",
          statId: stat.id,
          start: stat.start,
          end: stat.end,
          excerpt: stat.raw,
          message: {
            fr: `Degrés de liberté manquants sur le test t (« ${stat.raw} »).`,
            en: `Missing degrees of freedom on t-statistic (“${stat.raw}”).`,
          },
          suggestion: {
            fr: `Ajoutez les degrés de liberté entre parenthèses : ex. t(dl) ${stat.operator ?? "="} ${primary.raw}.`,
            en: `Include degrees of freedom in parentheses: e.g., t(df) ${stat.operator ?? "="} ${primary.raw}.`,
          },
        },
        stat
      );
    }

    if (stat.kind === "F") {
      const dfCount = stat.dfValues?.length ?? 0;
      if (dfCount < 2) {
        pushIssue(
          {
            code: "MISSING_DF",
            category: "apa",
            severity: "error",
            statId: stat.id,
            start: stat.start,
            end: stat.end,
            excerpt: stat.raw,
            message: {
              fr:
                dfCount === 0
                  ? `Degrés de liberté manquants sur la statistique F (« ${stat.raw} »).`
                  : `Un seul degré de liberté indiqué sur F (« ${stat.raw} ») : deux valeurs (df1, df2) sont requises.`,
              en:
                dfCount === 0
                  ? `Missing degrees of freedom on F-statistic (“${stat.raw}”).`
                  : `Only one degree of freedom reported on F (“${stat.raw}”): both df1 and df2 are required.`,
            },
            suggestion: {
              fr: `Utilisez le format APA 7 : F(dl1, dl2) ${stat.operator ?? "="} ${primary.raw}.`,
              en: `Use APA 7 format: F(df1, df2) ${stat.operator ?? "="} ${primary.raw}.`,
            },
          },
          stat
        );
      }
    }

    if (
      stat.kind === "chi2" &&
      !stat.dfRaw &&
      !hasAdjacentDf(prose, stat.start, stat.end)
    ) {
      pushIssue(
        {
          code: "MISSING_DF",
          category: "apa",
          severity: "warning",
          statId: stat.id,
          start: stat.start,
          end: stat.end,
          excerpt: stat.raw,
          message: {
            fr: `Degrés de liberté manquants sur le khi-deux (« ${stat.raw} »).`,
            en: `Missing degrees of freedom on chi-square statistic (“${stat.raw}”).`,
          },
          suggestion: {
            fr: `Précisez dl et effectif : χ²(dl, N = …) ${stat.operator ?? "="} ${primary.raw}.`,
            en: `Include df and sample size: χ²(df, N = …) ${stat.operator ?? "="} ${primary.raw}.`,
          },
        },
        stat
      );
    }
  }

  // Rule 7: Mixed decimal separators (. and ,) across prose stats
  if (separatorsUsed.has(".") && separatorsUsed.has(",")) {
    pushIssue({
      code: "MIXED_DECIMAL_SEPARATOR",
      category: "apa",
      severity: "warning",
      excerpt: ". / ,",
      message: {
        fr: `Séparateurs décimaux mélangés : votre texte combine des points (« . ») et des virgules (« , »).`,
        en: `Mixed decimal separators: your prose mixes dots (“.”) and commas (“,”).`,
      },
      suggestion: {
        fr: `Uniformisez l'ensemble de la section Résultats (virgule en français, point en anglais).`,
        en: `Standardize decimal separators throughout your Results section (dots in English, commas in French).`,
      },
    });
  }

  // Rule 8: Inconsistent decimal precision within a statistical family
  for (const [family, list] of familyDecimals.entries()) {
    if (list.length < 2) continue;
    const distinct = Array.from(new Set(list.map((x) => x.decimals))).sort(
      (a, b) => a - b
    );
    if (distinct.length > 1) {
      const sampleA = list.find((x) => x.decimals === distinct[0])!;
      const sampleB = list.find(
        (x) => x.decimals === distinct[distinct.length - 1]
      )!;
      const familyLabelFr =
        family === "M_SD" ? "moyennes et écarts-types (M / SD)" : `statistiques ${family}`;
      const familyLabelEn =
        family === "M_SD" ? "means and standard deviations (M / SD)" : `${family} statistics`;

      pushIssue(
        {
          code: "INCONSISTENT_DECIMALS",
          category: "apa",
          severity: "warning",
          statId: sampleB.stat.id,
          start: sampleB.stat.start,
          end: sampleB.stat.end,
          excerpt: `${sampleA.raw} vs ${sampleB.raw}`,
          message: {
            fr: `Précision décimale incohérente pour les ${familyLabelFr} : ${distinct.join(" et ")} décimales (« ${sampleA.raw} » vs « ${sampleB.raw} »).`,
            en: `Inconsistent decimal precision across ${familyLabelEn}: ${distinct.join(" vs ")} decimal places (“${sampleA.raw}” vs “${sampleB.raw}”).`,
          },
          suggestion: {
            fr: `Harmonisez le nombre de décimales (APA 7 recommande généralement 2 décimales pour M, SD, t, F, r et d, et 2 ou 3 pour p).`,
            en: `Use consistent decimal places (APA 7 generally recommends 2 decimals for M, SD, t, F, r, d, and 2 or 3 for exact p-values).`,
          },
        },
        sampleB.stat
      );
    }
  }

  // --- Phase 2: Cross-check prose numbers against source table ---
  let checkedNumbersCount = 0;
  let matchedNumbersCount = 0;
  let unmatchedNumbersCount = 0;

  if (sourceTable.entries.length > 0) {
    for (const stat of extractedStats) {
      if (!stat.hasSourceCheck) continue;

      let statAllMatched = true;

      stat.values.forEach((token, idx) => {
        checkedNumbersCount++;
        const { matched, closest } = matchValueAgainstSource(
          stat,
          token,
          idx === 0,
          sourceTable.entries,
          options.tolerance
        );

        if (matched) {
          matchedNumbersCount++;
          stat.matchedSources.push(matched);
        } else {
          unmatchedNumbersCount++;
          statAllMatched = false;
          stat.unmatchedValues.push({ token, closest });

          const transpositionHintFr = closest?.isTransposition
            ? ` Inversion probable avec « ${closest.entry.raw} » (${closest.entry.location}).`
            : closest
            ? ` Valeur la plus proche dans le tableau : « ${closest.entry.raw} » (${closest.entry.location}).`
            : "";

          const transpositionHintEn = closest?.isTransposition
            ? ` Likely digit transposition with “${closest.entry.raw}” (${closest.entry.location}).`
            : closest
            ? ` Closest value in table: “${closest.entry.raw}” (${closest.entry.location}).`
            : "";

          pushIssue(
            {
              code: "UNMATCHED_NUMBER",
              category: "ghost",
              severity: "error",
              statId: stat.id,
              start: stat.start,
              end: stat.end,
              excerpt: stat.raw,
              message: {
                fr: `Chiffre fantôme : « ${token.raw} » (dans ${stat.raw}) est absent du tableau source (tolérance ±${options.tolerance}).${transpositionHintFr}`,
                en: `Ghost / unmatched number: “${token.raw}” (in ${stat.raw}) is absent from the source table (±${options.tolerance} tolerance).${transpositionHintEn}`,
              },
              suggestion: {
                fr: closest
                  ? `Vérifiez si « ${token.raw} » devait être « ${closest.entry.raw} » (${closest.entry.location}) ou ajoutez le tableau manquant.`
                  : `Vérifiez ce nombre dans vos sorties statistiques ou complétez le tableau source.`,
                en: closest
                  ? `Check whether “${token.raw}” should be “${closest.entry.raw}” (${closest.entry.location}) or import the missing source table.`
                  : `Verify this value in your statistical output or add the corresponding source table.`,
              },
              closestCandidate: closest
                ? {
                    raw: closest.entry.raw,
                    location: closest.entry.location,
                    isTransposition: closest.isTransposition,
                  }
                : undefined,
            },
            stat
          );
        }
      });

      stat.matchStatus = statAllMatched ? "matched" : "unmatched";
    }
  }

  // Sort issues: position in prose first, then severity
  const severityRank: Record<IssueSeverity, number> = {
    error: 0,
    warning: 1,
    info: 2,
  };
  issues.sort((a, b) => {
    const posA = a.start ?? Number.MAX_SAFE_INTEGER;
    const posB = b.start ?? Number.MAX_SAFE_INTEGER;
    if (posA !== posB) return posA - posB;
    return severityRank[a.severity] - severityRank[b.severity];
  });

  const apaIssues = issues.filter((i) => i.category === "apa");
  const ghostIssues = issues.filter((i) => i.category === "ghost");
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const infoCount = issues.filter((i) => i.severity === "info").length;

  const consistencyRate =
    checkedNumbersCount > 0
      ? Math.round((matchedNumbersCount / checkedNumbersCount) * 1000) / 10
      : null;

  return {
    proseWordCount,
    extractedStats,
    issues,
    apaIssues,
    ghostIssues,
    errorCount,
    warningCount,
    infoCount,
    sourceTable,
    checkedNumbersCount,
    matchedNumbersCount,
    unmatchedNumbersCount,
    consistencyRate,
    options,
  };
}

export function buildApaHighlightedSegments(
  prose: string,
  report: ApaAuditReport
): ApaHighlightSegment[] {
  if (!prose) return [];

  const issueById = new Map(report.issues.map((i) => [i.id, i]));
  const segments: ApaHighlightSegment[] = [];
  let cursor = 0;

  for (const stat of report.extractedStats) {
    const start = Math.max(cursor, stat.start);
    if (start >= stat.end) continue;
    if (start > cursor) {
      segments.push({ text: prose.slice(cursor, start), kind: "plain" });
    }

    const statIssues = stat.issueIds
      .map((id) => issueById.get(id))
      .filter((i): i is AuditIssue => Boolean(i));

    let kind: ApaHighlightSegment["kind"] = "ok";
    let topIssue: AuditIssue | undefined;

    if (statIssues.some((i) => i.severity === "error")) {
      kind = "error";
      topIssue = statIssues.find((i) => i.severity === "error");
    } else if (statIssues.some((i) => i.severity === "warning" || i.severity === "info")) {
      kind = "warning";
      topIssue = statIssues[0];
    }

    segments.push({
      text: prose.slice(start, stat.end),
      kind,
      statId: stat.id,
      issueId: topIssue?.id,
    });
    cursor = stat.end;
  }

  if (cursor < prose.length) {
    segments.push({ text: prose.slice(cursor), kind: "plain" });
  }

  return segments;
}

export function buildApaMarkdownReport(
  report: ApaAuditReport,
  locale: Locale
): string {
  const isEn = locale === "en";
  const date = new Date().toISOString().slice(0, 10);

  const lines: string[] = [
    isEn
      ? `# APA & Numerical Consistency Audit Report (${date})`
      : `# Rapport d'audit numérique & normes APA 7 (${date})`,
    "",
    isEn
      ? `Generated 100% locally in browser via **Pollinea Academy (OT06)**.`
      : `Généré 100 % localement dans le navigateur via **Pollinea Académie (OT06)**.`,
    "",
    isEn
      ? [
          `- **Extracted statistical expressions:** ${report.extractedStats.length}`,
          `- **APA 7 issues:** ${report.apaIssues.length}`,
          `- **Ghost / unmatched numbers:** ${report.ghostIssues.length}`,
          `- **Errors / Warnings / Notes:** ${report.errorCount} / ${report.warningCount} / ${report.infoCount}`,
          report.consistencyRate !== null
            ? `- **Source table match rate (±${report.options.tolerance}):** ${report.consistencyRate}% (${report.matchedNumbersCount}/${report.checkedNumbersCount} numbers verified)`
            : `- **Source table cross-check:** Not provided`,
        ].join("\n")
      : [
          `- **Expressions statistiques extraites :** ${report.extractedStats.length}`,
          `- **Alertes normes APA 7 :** ${report.apaIssues.length}`,
          `- **Chiffres fantômes (absents du tableau) :** ${report.ghostIssues.length}`,
          `- **Erreurs / Avertissements / Notes :** ${report.errorCount} / ${report.warningCount} / ${report.infoCount}`,
          report.consistencyRate !== null
            ? `- **Taux de concordance avec le tableau (±${report.options.tolerance}) :** ${report.consistencyRate} % (${report.matchedNumbersCount}/${report.checkedNumbersCount} nombres vérifiés)`
            : `- **Croisement avec un tableau source :** Non fourni`,
        ].join("\n"),
    "",
  ];

  if (report.issues.length === 0) {
    lines.push(
      isEn
        ? "No APA formatting issues or unmatched numbers were detected."
        : "Aucune anomalie APA 7 ni chiffre fantôme n'a été détecté."
    );
  } else {
    lines.push(
      isEn ? "## Flagged Issues" : "## Anomalies détectées",
      "",
      isEn
        ? "| # | Category | Severity | Excerpt | Finding | Recommendation |"
        : "| # | Catégorie | Sévérité | Extrait | Constat | Recommandation |",
      "| ---: | :--- | :--- | :--- | :--- | :--- |"
    );
    report.issues.forEach((issue, idx) => {
      const cat =
        issue.category === "ghost"
          ? isEn
            ? "Ghost number"
            : "Chiffre fantôme"
          : "APA 7";
      const escPipe = (s: string) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ");
      lines.push(
        `| ${idx + 1} | ${cat} | ${issue.severity.toUpperCase()} | \`${escPipe(issue.excerpt)}\` | ${escPipe(issue.message[locale])} | ${escPipe(issue.suggestion[locale])} |`
      );
    });
  }

  return lines.join("\n");
}

export function buildApaCsvReport(
  report: ApaAuditReport,
  locale: Locale
): string {
  const isEn = locale === "en";
  const esc = (v: unknown) => {
    const s = String(v ?? "").replace(/\r?\n/g, " ");
    return /[",;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const header = isEn
    ? ["#", "Category", "Code", "Severity", "Excerpt", "Finding", "Recommendation", "Closest Source"]
    : ["#", "Catégorie", "Code", "Sévérité", "Extrait", "Constat", "Recommandation", "Source la plus proche"];

  const rows = report.issues.map((issue, idx) => [
    idx + 1,
    issue.category === "ghost"
      ? isEn
        ? "Ghost number"
        : "Chiffre fantôme"
      : "APA 7",
    issue.code,
    issue.severity,
    issue.excerpt,
    issue.message[locale],
    issue.suggestion[locale],
    issue.closestCandidate
      ? `${issue.closestCandidate.raw} (${issue.closestCandidate.location})`
      : "",
  ]);

  return (
    "\uFEFF" +
    [header, ...rows].map((row) => row.map(esc).join(",")).join("\r\n")
  );
}
