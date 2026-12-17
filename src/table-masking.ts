import type { Locale } from "./i18n.ts";

export type MaskThreshold = 3 | 5 | 10;
export type MaskStyle = "threshold" | "asterisk";
export type SourceFormat = "csv" | "tsv" | "html";
export type MicrodataRiskLevel = "none" | "suspect" | "critical";

export interface ParsedMaskingTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface ParsedSourceTables {
  format: SourceFormat;
  delimiter?: string;
  tables: ParsedMaskingTable[];
}

export interface MicrodataSignal {
  id:
    | "id_column"
    | "direct_identifiers"
    | "raw_ages_dates"
    | "individual_row_structure";
  severity: "high" | "medium";
  label: Record<Locale, string>;
  detail: Record<Locale, string>;
  matchedColumns: string[];
  sampleValues: string[];
}

export interface MicrodataAssessment {
  riskLevel: MicrodataRiskLevel;
  score: number;
  isParticipantLevelLikely: boolean;
  signals: MicrodataSignal[];
}

export interface SuppressedCell {
  rowIndex: number;
  colIndex: number;
  rowLabel: string;
  colLabel: string;
  originalValue: number;
  maskedValue: string;
  reason: "primary" | "secondary";
}

export interface SecondaryRisk {
  axis: "row" | "col";
  index: number;
  label: string;
  totalLabel: string;
  singleSuppressedCell: {
    rowIndex: number;
    colIndex: number;
    rowLabel: string;
    colLabel: string;
  };
  suggestedComplementaryCell: {
    rowIndex: number;
    colIndex: number;
    rowLabel: string;
    colLabel: string;
    value: number;
  } | null;
  resolved: boolean;
}

export interface MaskingOptions {
  threshold: MaskThreshold;
  maskStyle: MaskStyle;
  countColumns: string[];
  applySecondarySuppression: boolean;
}

export interface MaskingReport {
  tableTitle: string;
  sourceFormat: SourceFormat;
  headers: string[];
  originalRows: string[][];
  maskedRows: string[][];
  threshold: MaskThreshold;
  maskToken: string;
  applySecondarySuppression: boolean;
  countColumns: string[];
  countColIndices: number[];
  totalRowIndices: number[];
  totalColIndices: number[];
  microdata: MicrodataAssessment;
  primarySuppressed: SuppressedCell[];
  secondarySuppressed: SuppressedCell[];
  allSuppressed: SuppressedCell[];
  suppressedByCoord: Record<string, SuppressedCell>;
  secondaryRisks: SecondaryRisk[];
  unresolvedSecondaryRisks: SecondaryRisk[];
  d130Ready: boolean;
}

export const DEMO_JAMOVI_HTML: Record<Locale, string> = {
  fr: `<!-- Export HTML de tableau croisé (style jamovi / JASP) -->
<table>
  <caption>Tableau 1 — Répartition des participants par site clinique et modalité d'intervention</caption>
  <thead>
    <tr>
      <th>Site clinique</th>
      <th>En présentiel</th>
      <th>Hybride</th>
      <th>À distance</th>
      <th>Total</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>CHU Montréal</td>
      <td>24</td>
      <td>18</td>
      <td>12</td>
      <td>54</td>
    </tr>
    <tr>
      <td>CISSS Montérégie</td>
      <td>15</td>
      <td>9</td>
      <td>3</td>
      <td>27</td>
    </tr>
    <tr>
      <td>CIUSSS Capitale-Nationale</td>
      <td>19</td>
      <td>14</td>
      <td>7</td>
      <td>40</td>
    </tr>
    <tr>
      <td>Clinique Abitibi-Témiscamingue</td>
      <td>6</td>
      <td>2</td>
      <td>4</td>
      <td>12</td>
    </tr>
    <tr>
      <td>Clinique Côte-Nord</td>
      <td>8</td>
      <td>6</td>
      <td>1</td>
      <td>15</td>
    </tr>
    <tr>
      <td>Total</td>
      <td>72</td>
      <td>49</td>
      <td>27</td>
      <td>148</td>
    </tr>
  </tbody>
</table>`,
  en: `<!-- Cross-tabulation HTML export (jamovi / JASP style) -->
<table>
  <caption>Table 1 — Participant distribution by clinical site and intervention modality</caption>
  <thead>
    <tr>
      <th>Clinical site</th>
      <th>In-person</th>
      <th>Hybrid</th>
      <th>Remote</th>
      <th>Total</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Montreal University Hospital</td>
      <td>24</td>
      <td>18</td>
      <td>12</td>
      <td>54</td>
    </tr>
    <tr>
      <td>Monteregie Health Network</td>
      <td>15</td>
      <td>9</td>
      <td>3</td>
      <td>27</td>
    </tr>
    <tr>
      <td>Quebec City Health Network</td>
      <td>19</td>
      <td>14</td>
      <td>7</td>
      <td>40</td>
    </tr>
    <tr>
      <td>Abitibi-Temiscamingue Clinic</td>
      <td>6</td>
      <td>2</td>
      <td>4</td>
      <td>12</td>
    </tr>
    <tr>
      <td>North Shore Clinic</td>
      <td>8</td>
      <td>6</td>
      <td>1</td>
      <td>15</td>
    </tr>
    <tr>
      <td>Total</td>
      <td>72</td>
      <td>49</td>
      <td>27</td>
      <td>148</td>
    </tr>
  </tbody>
</table>`,
};

export const DEMO_MICRODATA_CSV: Record<Locale, string> = {
  fr: `participant_id;nom_complet;courriel;age;date_entrevue;site;groupe;score_phq9;suivi_complete
P001;Alex Tremblay;alex.tremblay@exemple.test;34;2025-11-04;CHU Montréal;Intervention;12;1
P002;Samira Benali;samira.benali@exemple.test;29;2025-11-05;CISSS Montérégie;Témoin;8;1
P003;Marc-Antoine Gagnon;ma.gagnon@exemple.test;47;2025-11-06;CHU Montréal;Intervention;15;0
P004;Chloé Bouchard;chloe.bouchard@exemple.test;22;2025-11-07;Clinique Côte-Nord;Intervention;9;1
P005;Youssef El-Mansouri;y.elmansouri@exemple.test;53;2025-11-08;CIUSSS Capitale-Nationale;Témoin;6;1
P006;Émilie Lavoie;emilie.lavoie@exemple.test;38;2025-11-09;CISSS Montérégie;Intervention;11;1
P007;David Roy;david.roy@exemple.test;61;2025-11-11;Clinique Abitibi;Témoin;14;0
P008;Nadia Ouellet;nadia.ouellet@exemple.test;31;2025-11-12;CHU Montréal;Intervention;7;1
P009;Thomas Pelletier;t.pelletier@exemple.test;44;2025-11-14;CIUSSS Capitale-Nationale;Témoin;10;1
P010;Laurence Côté;laurence.cote@exemple.test;27;2025-11-15;Clinique Côte-Nord;Intervention;5;1
P011;Kevin Desjardins;k.desjardins@exemple.test;49;2025-11-16;CHU Montréal;Témoin;13;0
P012;Amélie Fortin;amelie.fortin@exemple.test;36;2025-11-18;CISSS Montérégie;Intervention;9;1`,
  en: `participant_id,full_name,email,age,interview_date,site,group,phq9_score,followup_done
P001,Alex Tremblay,alex.tremblay@example.test,34,2025-11-04,Montreal Hospital,Intervention,12,1
P002,Samira Benali,samira.benali@example.test,29,2025-11-05,Monteregie Network,Control,8,1
P003,Marc-Antoine Gagnon,ma.gagnon@example.test,47,2025-11-06,Montreal Hospital,Intervention,15,0
P004,Chloe Bouchard,chloe.bouchard@example.test,22,2025-11-07,North Shore Clinic,Intervention,9,1
P005,Youssef El-Mansouri,y.elmansouri@example.test,53,2025-11-08,Quebec City Network,Control,6,1
P006,Emilie Lavoie,emilie.lavoie@example.test,38,2025-11-09,Monteregie Network,Intervention,11,1
P007,David Roy,david.roy@example.test,61,2025-11-11,Abitibi Clinic,Control,14,0
P008,Nadia Ouellet,nadia.ouellet@example.test,31,2025-11-12,Montreal Hospital,Intervention,7,1
P009,Thomas Pelletier,t.pelletier@example.test,44,2025-11-14,Quebec City Network,Control,10,1
P010,Laurence Cote,laurence.cote@example.test,27,2025-11-15,North Shore Clinic,Intervention,5,1
P011,Kevin Desjardins,k.desjardins@example.test,49,2025-11-16,Montreal Hospital,Control,13,0
P012,Amelie Fortin,amelie.fortin@example.test,36,2025-11-18,Monteregie Network,Intervention,9,1`,
};

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–")
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    });
}

function stripHtmlTags(html: string): string {
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim()
  );
}

function makeUniqueHeaders(rawHeaders: string[]): string[] {
  const seen = new Map<string, number>();
  return rawHeaders.map((h, i) => {
    const base = h.trim() || `Col_${i + 1}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base} (${count + 1})`;
  });
}

function parseHtmlRows(sectionHtml: string): string[][] {
  const rows: string[][] = [];
  const trRegex = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let trMatch: RegExpExecArray | null;

  while ((trMatch = trRegex.exec(sectionHtml)) !== null) {
    const rowHtml = trMatch[1];
    const cells: string[] = [];
    const cellRegex = /<(th|td)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
    let cellMatch: RegExpExecArray | null;

    while ((cellMatch = cellRegex.exec(rowHtml)) !== null) {
      const attrs = cellMatch[2] || "";
      const text = stripHtmlTags(cellMatch[3]);
      const colspanMatch = attrs.match(/colspan\s*=\s*["']?(\d+)["']?/i);
      const colspan = colspanMatch
        ? Math.max(1, Math.min(20, Number.parseInt(colspanMatch[1], 10)))
        : 1;
      cells.push(text);
      for (let k = 1; k < colspan; k++) {
        cells.push("");
      }
    }

    if (cells.some((c) => c.length > 0)) {
      rows.push(cells);
    }
  }

  return rows;
}

export function extractHtmlTables(rawHtml: string): ParsedMaskingTable[] {
  const cleaned = rawHtml
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "");

  const tables: ParsedMaskingTable[] = [];
  const tableRegex = /<table\b[^>]*>([\s\S]*?)<\/table>/gi;
  let match: RegExpExecArray | null;
  let tableNum = 0;

  while ((match = tableRegex.exec(cleaned)) !== null) {
    tableNum++;
    const tableBody = match[1];
    const captionMatch = tableBody.match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/i);
    const title = captionMatch
      ? stripHtmlTags(captionMatch[1])
      : `Table ${tableNum}`;

    const theadMatch = tableBody.match(/<thead\b[^>]*>([\s\S]*?)<\/thead>/i);
    const tbodyMatch = tableBody.match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i);
    const tfootMatch = tableBody.match(/<tfoot\b[^>]*>([\s\S]*?)<\/tfoot>/i);

    let headerRow: string[] = [];
    let bodyRows: string[][] = [];

    if (theadMatch) {
      const theadRows = parseHtmlRows(theadMatch[1]);
      if (theadRows.length === 1) {
        headerRow = theadRows[0];
      } else if (theadRows.length > 1) {
        // jamovi / JASP often emit a super-header row above the actual column labels
        headerRow = theadRows[theadRows.length - 1].map((cell, idx) => {
          if (cell) return cell;
          for (let r = theadRows.length - 2; r >= 0; r--) {
            if (theadRows[r][idx]) return theadRows[r][idx];
          }
          return "";
        });
      }
      if (tbodyMatch) {
        bodyRows.push(...parseHtmlRows(tbodyMatch[1]));
      }
      if (tfootMatch) {
        bodyRows.push(...parseHtmlRows(tfootMatch[1]));
      }
      if (!tbodyMatch && !tfootMatch) {
        const rest = tableBody.replace(/<thead\b[^>]*>[\s\S]*?<\/thead>/gi, "");
        bodyRows.push(...parseHtmlRows(rest));
      }
    } else {
      const allRows = parseHtmlRows(tableBody);
      if (allRows.length > 0) {
        headerRow = allRows[0];
        bodyRows = allRows.slice(1);
      }
    }

    if (headerRow.length === 0 && bodyRows.length === 0) continue;

    const maxCols = Math.max(
      headerRow.length,
      ...bodyRows.map((r) => r.length)
    );
    if (maxCols === 0) continue;

    const paddedHeaders = [...headerRow];
    while (paddedHeaders.length < maxCols) paddedHeaders.push("");
    const headers = makeUniqueHeaders(paddedHeaders);

    const normalizedRows = bodyRows.map((r) => {
      const copy = [...r];
      while (copy.length < maxCols) copy.push("");
      return copy.slice(0, maxCols);
    });

    tables.push({
      title,
      headers,
      rows: normalizedRows,
    });
  }

  return tables;
}

function detectDelimiter(text: string): string {
  const sampleLines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 8);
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

export function parseDelimitedTable(raw: string): {
  table: ParsedMaskingTable;
  delimiter: string;
} {
  const cleaned = raw.replace(/^\uFEFF/, "").trim();
  if (!cleaned) {
    return {
      table: { title: "Table 1", headers: [], rows: [] },
      delimiter: ",",
    };
  }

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

  if (records.length === 0) {
    return {
      table: { title: "Table 1", headers: [], rows: [] },
      delimiter,
    };
  }

  const maxCols = Math.max(...records.map((r) => r.length));
  const rawHeaders = [...records[0]];
  while (rawHeaders.length < maxCols) rawHeaders.push("");
  const headers = makeUniqueHeaders(rawHeaders);

  const rows = records.slice(1).map((r) => {
    const padded = [...r];
    while (padded.length < maxCols) padded.push("");
    return padded.slice(0, maxCols);
  });

  return {
    table: { title: "Table 1", headers, rows },
    delimiter,
  };
}

export function parseInputTables(raw: string): ParsedSourceTables {
  const cleaned = raw.replace(/^\uFEFF/, "").trim();
  if (!cleaned) {
    return { format: "csv", delimiter: ",", tables: [] };
  }

  if (/<table\b/i.test(cleaned) && /<\/table>/i.test(cleaned)) {
    const tables = extractHtmlTables(cleaned);
    if (tables.length > 0) {
      return { format: "html", tables };
    }
  }

  const { table, delimiter } = parseDelimitedTable(cleaned);
  return {
    format: delimiter === "\t" ? "tsv" : "csv",
    delimiter,
    tables: table.headers.length > 0 ? [table] : [],
  };
}

export function parseIntegerCount(raw: string | undefined): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Exclude percentages, decimals, inequalities, signs, or strings with letters
  if (/[%.,<>a-zA-Z]/.test(trimmed)) return null;
  // Allow space or thin-space thousands separators (e.g. "1 240")
  const compact = trimmed.replace(/[\s\u00A0\u202F]/g, "");
  if (!/^\d+$/.test(compact)) return null;
  const num = Number.parseInt(compact, 10);
  if (!Number.isSafeInteger(num) || num < 0) return null;
  return num;
}

const TOTAL_LABEL_RE =
  /^(total|totaux|somme|sum|ensemble|all|grand\s*total|n\s*total|total\s*n|sous[- ]?total|subtotal)$/i;

export function detectTotalRows(rows: string[][]): number[] {
  const indices: number[] = [];
  rows.forEach((row, idx) => {
    const first = (row[0] ?? "").trim();
    const second = (row[1] ?? "").trim();
    if (TOTAL_LABEL_RE.test(first) || (!first && TOTAL_LABEL_RE.test(second))) {
      indices.push(idx);
    }
  });
  return indices;
}

export function detectTotalColumns(headers: string[]): number[] {
  const indices: number[] = [];
  headers.forEach((h, idx) => {
    if (TOTAL_LABEL_RE.test(h.trim())) {
      indices.push(idx);
    }
  });
  return indices;
}

const NON_COUNT_HEADER_RE =
  /(%|pct|pourcent|percent|prop|ratio|taux|rate|^p$|p[-_ ]?val|pval|sig\.?|^sd$|^et$|ecart|mean|moy|moyenne|median|médiane|^min$|^max$|^df$|^dl$|chi|χ|^t$|^f$|^r$|^z$|beta|^se$|^ci$|^ic$|âge|age|année|annee|year|date|dob|ddn|naissance|birth|^id$|_id$|participant|sujet|subject|patient|respondent|répondant|repondant|dossier|matricule|code|score|phq|gad|likert|email|courriel|mail|nom|prénom|prenom|name|tel|phone|adresse|address)/i;

export function autoDetectCountColumns(
  headers: string[],
  rows: string[][],
  totalRowIndices: number[]
): string[] {
  if (headers.length === 0 || rows.length === 0) return [];

  const totalRowSet = new Set(totalRowIndices);
  const totalColSet = new Set(detectTotalColumns(headers));
  const dataRows = rows.filter((_, idx) => !totalRowSet.has(idx));
  const effectiveRows = dataRows.length > 0 ? dataRows : rows;

  const detected: string[] = [];

  headers.forEach((header, colIdx) => {
    // Usually column 0 is a category/stub label unless it's purely numeric counts
    if (totalColSet.has(colIdx)) return;
    if (NON_COUNT_HEADER_RE.test(header.trim())) return;

    let nonEmpty = 0;
    let integerCount = 0;
    let yearLikeCount = 0;

    for (const row of effectiveRows) {
      const val = (row[colIdx] ?? "").trim();
      if (!val || ["-", "—", "na", "n/a"].includes(val.toLowerCase())) continue;
      nonEmpty++;
      const n = parseIntegerCount(val);
      if (n !== null) {
        integerCount++;
        if (n >= 1900 && n <= 2099) yearLikeCount++;
      }
    }

    if (nonEmpty === 0) return;
    const ratio = integerCount / nonEmpty;
    const allYears = integerCount > 0 && yearLikeCount === integerCount;

    if (ratio >= 0.7 && !allYears) {
      // Avoid picking column 0 if it looks like a sequential row number 1, 2, 3...
      if (colIdx === 0 && effectiveRows.length >= 4) {
        const vals = effectiveRows
          .map((r) => parseIntegerCount(r[0]))
          .filter((v): v is number => v !== null);
        const isSequential =
          vals.length === effectiveRows.length &&
          vals.every((v, i) => v === vals[0] + i);
        if (isSequential) return;
      }
      detected.push(header);
    }
  });

  return detected;
}

const ID_HEADER_RE =
  /(^id$|_id$|^pid$|participant|sujet|subject|patient|respondent|répondant|repondant|dossier|matricule|case[-_ ]?id|record[-_ ]?id|identifiant)/i;
const ID_VALUE_RE =
  /^(p|pat|subj|suj|part|resp|id|case|ent|sub|ind)[-_#]?\d{2,}$|^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DIRECT_ID_HEADER_RE =
  /(^nom$|nom_complet|prenom|prénom|first[-_ ]?name|last[-_ ]?name|full[-_ ]?name|email|e-mail|courriel|telephone|téléphone|phone|mobile|adresse|address|postal|nas|ssn|ramq|dob|ddn|date[-_ ]?naissance|birth[-_ ]?date)/i;
const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const PHONE_RE = /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/;
const POSTAL_CA_RE = /\b[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d\b/;

const AGE_HEADER_RE = /(^age$|^âge$|age_ans|age_years|participant_age)/i;
const DATE_HEADER_RE =
  /(date|entrevue|interview|visite|visit|naissance|birth|dob|ddn|timestamp|horodatage)/i;
const DATE_VALUE_RE =
  /^(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4})(?:[ T]\d{1,2}:\d{2})?$/;

export function detectMicrodata(table: ParsedMaskingTable): MicrodataAssessment {
  const { headers, rows } = table;
  if (headers.length === 0 || rows.length === 0) {
    return {
      riskLevel: "none",
      score: 0,
      isParticipantLevelLikely: false,
      signals: [],
    };
  }

  const totalRowSet = new Set(detectTotalRows(rows));
  const totalColIndices = detectTotalColumns(headers);
  const dataRows = rows.filter((_, idx) => !totalRowSet.has(idx));
  const signals: MicrodataSignal[] = [];

  // 1. Participant / ID column heuristic
  const idCols: string[] = [];
  const idSamples: string[] = [];
  headers.forEach((h, colIdx) => {
    const colValues = dataRows
      .map((r) => (r[colIdx] ?? "").trim())
      .filter(Boolean);
    const uniqueRatio =
      colValues.length > 0 ? new Set(colValues).size / colValues.length : 0;
    const idValueHits = colValues.filter((v) => ID_VALUE_RE.test(v));

    if (
      (ID_HEADER_RE.test(h.trim()) && colValues.length >= 3 && uniqueRatio >= 0.75) ||
      (colValues.length >= 4 && idValueHits.length / colValues.length >= 0.6)
    ) {
      idCols.push(h);
      idSamples.push(...colValues.slice(0, 3));
    }
  });

  if (idCols.length > 0) {
    signals.push({
      id: "id_column",
      severity: "high",
      label: {
        fr: "Colonne d'identifiants individuels détectée",
        en: "Individual participant ID column detected",
      },
      detail: {
        fr: `Des identifiants uniques par ligne (${idCols.join(", ")}) indiquent un fichier de microdonnées (1 ligne = 1 participant) plutôt qu'un tableau agrégé.`,
        en: `Row-level unique identifiers (${idCols.join(", ")}) indicate participant microdata (1 row = 1 person) rather than an aggregated summary table.`,
      },
      matchedColumns: idCols,
      sampleValues: Array.from(new Set(idSamples)).slice(0, 4),
    });
  }

  // 2. Direct personal identifiers (emails, phones, names, postal codes)
  const directCols = new Set<string>();
  const directSamples: string[] = [];

  headers.forEach((h, colIdx) => {
    if (DIRECT_ID_HEADER_RE.test(h.trim())) {
      directCols.add(h);
      const firstVal = dataRows.find((r) => (r[colIdx] ?? "").trim())?.[colIdx];
      if (firstVal) directSamples.push(firstVal.trim());
    }
    for (const r of dataRows) {
      const val = (r[colIdx] ?? "").trim();
      if (!val) continue;
      if (EMAIL_RE.test(val) || PHONE_RE.test(val) || POSTAL_CA_RE.test(val)) {
        directCols.add(h);
        if (directSamples.length < 4) directSamples.push(val);
      }
    }
  });

  if (directCols.size > 0) {
    signals.push({
      id: "direct_identifiers",
      severity: "high",
      label: {
        fr: "Identifiants directs repérés (noms, courriels ou coordonnées)",
        en: "Direct personal identifiers found (names, emails, or contact info)",
      },
      detail: {
        fr: `Colonnes suspectes : ${Array.from(directCols).join(", ")}. Ne partagez, ne publiez et n'importez jamais de tableau contenant des identifiants directs.`,
        en: `Flagged columns: ${Array.from(directCols).join(", ")}. Never share, publish, or import tables containing direct personal identifiers.`,
      },
      matchedColumns: Array.from(directCols),
      sampleValues: Array.from(new Set(directSamples)).slice(0, 4),
    });
  }

  // 3. Raw individual ages or exact dates across rows
  const ageDateCols: string[] = [];
  const ageDateSamples: string[] = [];

  headers.forEach((h, colIdx) => {
    const vals = dataRows.map((r) => (r[colIdx] ?? "").trim()).filter(Boolean);
    if (vals.length < 4) return;

    const isAgeHeader = AGE_HEADER_RE.test(h.trim());
    const ageIntegers = vals
      .map((v) => parseIntegerCount(v))
      .filter((n): n is number => n !== null && n >= 0 && n <= 115);

    if (
      isAgeHeader &&
      ageIntegers.length / vals.length >= 0.7 &&
      new Set(ageIntegers).size >= 4
    ) {
      ageDateCols.push(h);
      ageDateSamples.push(...vals.slice(0, 3));
      return;
    }

    const dateHits = vals.filter((v) => DATE_VALUE_RE.test(v));
    if (
      (DATE_HEADER_RE.test(h.trim()) && dateHits.length / vals.length >= 0.5) ||
      (vals.length >= 6 && dateHits.length / vals.length >= 0.75)
    ) {
      ageDateCols.push(h);
      ageDateSamples.push(...dateHits.slice(0, 3));
    }
  });

  if (ageDateCols.length > 0) {
    signals.push({
      id: "raw_ages_dates",
      severity: "high",
      label: {
        fr: "Âges bruts ou dates individuelles exactes",
        en: "Raw individual ages or exact visit/birth dates",
      },
      detail: {
        fr: `Les colonnes ${ageDateCols.join(", ")} contiennent des valeurs granulaires (âges exacts ou dates) typiques d'un jeu de données individuel et propices à la ré-identification.`,
        en: `Columns ${ageDateCols.join(", ")} contain granular values (exact ages or dates) typical of individual-level records and quasi-identifier re-identification risk.`,
      },
      matchedColumns: ageDateCols,
      sampleValues: Array.from(new Set(ageDateSamples)).slice(0, 4),
    });
  }

  // 4. Individual row structure heuristic (many unique rows + binary/Likert/score columns + no totals)
  if (
    dataRows.length >= 8 &&
    totalRowSet.size === 0 &&
    totalColIndices.length === 0
  ) {
    const uniqueRowCount = new Set(dataRows.map((r) => r.join("||"))).size;
    const uniqueRowRatio = uniqueRowCount / dataRows.length;

    const binaryOrSmallScaleCols: string[] = [];
    headers.forEach((h, colIdx) => {
      const vals = dataRows
        .map((r) => (r[colIdx] ?? "").trim().toLowerCase())
        .filter(Boolean);
      if (vals.length < 6) return;
      const distinct = new Set(vals);
      const isBinary =
        distinct.size === 2 &&
        Array.from(distinct).every((v) =>
          ["0", "1", "oui", "non", "yes", "no", "true", "false", "f", "m"].includes(v)
        );
      const ints = vals
        .map((v) => parseIntegerCount(v))
        .filter((n): n is number => n !== null);
      const isScoreOrLikert =
        ints.length / vals.length >= 0.85 &&
        Math.max(...ints) <= 30 &&
        distinct.size >= 3 &&
        /(score|likert|item|q\d|phq|gad|bdi|echelle|scale|niveau|level|suivi|statut|status)/i.test(
          h
        );
      if (isBinary || isScoreOrLikert) {
        binaryOrSmallScaleCols.push(h);
      }
    });

    if (uniqueRowRatio >= 0.8 && binaryOrSmallScaleCols.length >= 2) {
      signals.push({
        id: "individual_row_structure",
        severity: "medium",
        label: {
          fr: "Structure de tableau individuel (nombreuses lignes uniques + variables binaires/scores)",
          en: "Individual-record structure (high unique-row ratio + binary/score columns)",
        },
        detail: {
          fr: `${dataRows.length} lignes sans ligne/colonne Total et plusieurs variables individuelles (${binaryOrSmallScaleCols.join(", ")}) évoquent une base brute plutôt qu'un tableau d'effectifs agrégés.`,
          en: `${dataRows.length} rows with no Total margins and multiple individual-level variables (${binaryOrSmallScaleCols.join(", ")}) resemble raw dataset rows rather than an aggregated count table.`,
        },
        matchedColumns: binaryOrSmallScaleCols,
        sampleValues: [],
      });
    }
  }

  let score = 0;
  for (const s of signals) {
    score += s.severity === "high" ? 40 : 25;
  }
  score = Math.min(100, score);

  const riskLevel: MicrodataRiskLevel =
    score >= 50 ? "critical" : score >= 25 ? "suspect" : "none";

  return {
    riskLevel,
    score,
    isParticipantLevelLikely: riskLevel === "critical",
    signals,
  };
}

export function getMaskToken(
  threshold: MaskThreshold,
  maskStyle: MaskStyle
): string {
  return maskStyle === "asterisk" ? "*" : `< ${threshold}`;
}

export function analyzeTableMasking(
  table: ParsedMaskingTable,
  sourceFormat: SourceFormat,
  options: MaskingOptions
): MaskingReport {
  const { headers, rows } = table;
  const { threshold, maskStyle, countColumns, applySecondarySuppression } =
    options;
  const maskToken = getMaskToken(threshold, maskStyle);

  const totalRowIndices = detectTotalRows(rows);
  const totalColIndices = detectTotalColumns(headers);
  const totalRowSet = new Set(totalRowIndices);
  const totalColSet = new Set(totalColIndices);

  const countColIndices = countColumns
    .map((c) => headers.indexOf(c))
    .filter((idx) => idx >= 0 && !totalColSet.has(idx));

  const microdata = detectMicrodata(table);

  const coordKey = (r: number, c: number) => `${r}:${c}`;
  const suppressedByCoord: Record<string, SuppressedCell> = {};
  const primarySuppressed: SuppressedCell[] = [];
  const secondarySuppressed: SuppressedCell[] = [];

  const getRowLabel = (r: number) => (rows[r]?.[0] ?? "").trim() || `#${r + 1}`;

  // Step 1: Primary suppression (1 <= n < threshold) on selected count columns
  // Also check total rows/cols if a marginal total itself is 1 <= n < threshold
  const checkedColIndices = Array.from(
    new Set([...countColIndices, ...totalColIndices])
  );

  rows.forEach((row, r) => {
    checkedColIndices.forEach((c) => {
      const n = parseIntegerCount(row[c]);
      if (n !== null && n >= 1 && n < threshold) {
        const cell: SuppressedCell = {
          rowIndex: r,
          colIndex: c,
          rowLabel: getRowLabel(r),
          colLabel: headers[c] ?? `Col_${c + 1}`,
          originalValue: n,
          maskedValue: maskToken,
          reason: "primary",
        };
        suppressedByCoord[coordKey(r, c)] = cell;
        primarySuppressed.push(cell);
      }
    });
  });

  const interiorRowIndices = rows
    .map((_, idx) => idx)
    .filter((idx) => !totalRowSet.has(idx));

  const findRowCandidate = (r: number): { c: number; value: number } | null => {
    let best: { c: number; value: number } | null = null;
    for (const c of countColIndices) {
      if (suppressedByCoord[coordKey(r, c)]) continue;
      const n = parseIntegerCount(rows[r]?.[c]);
      if (n === null || n < threshold) continue;
      if (!best || n < best.value) {
        best = { c, value: n };
      }
    }
    return best;
  };

  const findColCandidate = (c: number): { r: number; value: number } | null => {
    let best: { r: number; value: number } | null = null;
    for (const r of interiorRowIndices) {
      if (suppressedByCoord[coordKey(r, c)]) continue;
      const n = parseIntegerCount(rows[r]?.[c]);
      if (n === null || n < threshold) continue;
      if (!best || n < best.value) {
        best = { r, value: n };
      }
    }
    return best;
  };

  const collectVulnerableAxes = (): SecondaryRisk[] => {
    const risks: SecondaryRisk[] = [];

    // Row back-calculation risks (requires at least one total column with a numeric value in this row)
    for (const r of interiorRowIndices) {
      const activeTotalCol = totalColIndices.find((tc) => {
        if (suppressedByCoord[coordKey(r, tc)]) return false;
        return parseIntegerCount(rows[r]?.[tc]) !== null;
      });
      if (activeTotalCol === undefined) continue;

      const suppressedInRow = countColIndices.filter((c) =>
        Boolean(suppressedByCoord[coordKey(r, c)])
      );
      if (suppressedInRow.length === 1) {
        const sc = suppressedInRow[0];
        const cand = findRowCandidate(r);
        risks.push({
          axis: "row",
          index: r,
          label: getRowLabel(r),
          totalLabel: headers[activeTotalCol] ?? "Total",
          singleSuppressedCell: {
            rowIndex: r,
            colIndex: sc,
            rowLabel: getRowLabel(r),
            colLabel: headers[sc] ?? `Col_${sc + 1}`,
          },
          suggestedComplementaryCell: cand
            ? {
                rowIndex: r,
                colIndex: cand.c,
                rowLabel: getRowLabel(r),
                colLabel: headers[cand.c] ?? `Col_${cand.c + 1}`,
                value: cand.value,
              }
            : null,
          resolved: false,
        });
      }
    }

    // Column back-calculation risks (requires at least one total row with a numeric value in this col)
    for (const c of countColIndices) {
      const activeTotalRow = totalRowIndices.find((tr) => {
        if (suppressedByCoord[coordKey(tr, c)]) return false;
        return parseIntegerCount(rows[tr]?.[c]) !== null;
      });
      if (activeTotalRow === undefined) continue;

      const suppressedInCol = interiorRowIndices.filter((r) =>
        Boolean(suppressedByCoord[coordKey(r, c)])
      );
      if (suppressedInCol.length === 1) {
        const sr = suppressedInCol[0];
        const cand = findColCandidate(c);
        risks.push({
          axis: "col",
          index: c,
          label: headers[c] ?? `Col_${c + 1}`,
          totalLabel: getRowLabel(activeTotalRow),
          singleSuppressedCell: {
            rowIndex: sr,
            colIndex: c,
            rowLabel: getRowLabel(sr),
            colLabel: headers[c] ?? `Col_${c + 1}`,
          },
          suggestedComplementaryCell: cand
            ? {
                rowIndex: cand.r,
                colIndex: c,
                rowLabel: getRowLabel(cand.r),
                colLabel: headers[c] ?? `Col_${c + 1}`,
                value: cand.value,
              }
            : null,
          resolved: false,
        });
      }
    }

    return risks;
  };

  // Capture initial secondary risks before optional auto-suppression
  const initialRisks = collectVulnerableAxes();

  if (applySecondarySuppression && initialRisks.length > 0) {
    // Iterative complementary suppression (up to 6 passes to settle row/col cascades)
    for (let pass = 0; pass < 6; pass++) {
      const currentRisks = collectVulnerableAxes();
      if (currentRisks.length === 0) break;

      const vulnerableRows = new Set(
        currentRisks.filter((rk) => rk.axis === "row").map((rk) => rk.index)
      );
      const vulnerableCols = new Set(
        currentRisks.filter((rk) => rk.axis === "col").map((rk) => rk.index)
      );

      let addedAny = false;

      // Prefer intersections of a vulnerable row and a vulnerable col first
      for (const r of vulnerableRows) {
        let bestIntersection: { c: number; value: number } | null = null;
        for (const c of vulnerableCols) {
          if (suppressedByCoord[coordKey(r, c)]) continue;
          const n = parseIntegerCount(rows[r]?.[c]);
          if (n === null || n < threshold) continue;
          if (!bestIntersection || n < bestIntersection.value) {
            bestIntersection = { c, value: n };
          }
        }
        if (bestIntersection) {
          const cell: SuppressedCell = {
            rowIndex: r,
            colIndex: bestIntersection.c,
            rowLabel: getRowLabel(r),
            colLabel: headers[bestIntersection.c] ?? `Col_${bestIntersection.c + 1}`,
            originalValue: bestIntersection.value,
            maskedValue: maskToken,
            reason: "secondary",
          };
          suppressedByCoord[coordKey(r, bestIntersection.c)] = cell;
          secondarySuppressed.push(cell);
          addedAny = true;
        }
      }

      if (addedAny) continue;

      // Otherwise suppress the suggested complementary cell for the first remaining risk
      const firstFixable = currentRisks.find(
        (rk) => rk.suggestedComplementaryCell !== null
      );
      if (!firstFixable || !firstFixable.suggestedComplementaryCell) break;

      const target = firstFixable.suggestedComplementaryCell;
      const key = coordKey(target.rowIndex, target.colIndex);
      if (!suppressedByCoord[key]) {
        const cell: SuppressedCell = {
          rowIndex: target.rowIndex,
          colIndex: target.colIndex,
          rowLabel: target.rowLabel,
          colLabel: target.colLabel,
          originalValue: target.value,
          maskedValue: maskToken,
          reason: "secondary",
        };
        suppressedByCoord[key] = cell;
        secondarySuppressed.push(cell);
      } else {
        break;
      }
    }
  }

  const remainingRisks = collectVulnerableAxes();
  const remainingKeySet = new Set(
    remainingRisks.map((rk) => `${rk.axis}:${rk.index}`)
  );

  const secondaryRisks: SecondaryRisk[] = initialRisks.map((rk) => ({
    ...rk,
    resolved: !remainingKeySet.has(`${rk.axis}:${rk.index}`),
  }));

  // Build masked matrix
  const maskedRows = rows.map((row, r) =>
    row.map((val, c) => {
      const sup = suppressedByCoord[coordKey(r, c)];
      return sup ? sup.maskedValue : val;
    })
  );

  const allSuppressed = [...primarySuppressed, ...secondarySuppressed].sort(
    (a, b) => a.rowIndex - b.rowIndex || a.colIndex - b.colIndex
  );

  const d130Ready =
    !microdata.isParticipantLevelLikely && remainingRisks.length === 0;

  return {
    tableTitle: table.title,
    sourceFormat,
    headers,
    originalRows: rows,
    maskedRows,
    threshold,
    maskToken,
    applySecondarySuppression,
    countColumns: countColIndices.map((idx) => headers[idx]),
    countColIndices,
    totalRowIndices,
    totalColIndices,
    microdata,
    primarySuppressed,
    secondarySuppressed,
    allSuppressed,
    suppressedByCoord,
    secondaryRisks,
    unresolvedSecondaryRisks: remainingRisks,
    d130Ready,
  };
}

export function buildMaskedCsv(report: MaskingReport): string {
  const esc = (v: unknown) => {
    const s = String(v ?? "").replace(/\r?\n/g, " ");
    return /[",;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return (
    "\uFEFF" +
    [report.headers, ...report.maskedRows]
      .map((row) => row.map(esc).join(","))
      .join("\r\n")
  );
}

export function buildD130Json(report: MaskingReport, locale: Locale): string {
  const sealedRows = report.maskedRows.map((row) => {
    const obj: Record<string, string> = {};
    report.headers.forEach((h, i) => {
      obj[h] = row[i] ?? "";
    });
    return obj;
  });

  // Intentionally omit raw originalValue from masked_cells so the sealed export never leaks < threshold counts
  const payload = {
    schema_version: "pollinea.d130.quantitative_summary.v1",
    tool: "Pollinea Académie OT05",
    generated_at: new Date().toISOString(),
    locale,
    source_format: report.sourceFormat,
    table_title: report.tableTitle,
    privacy_attestation: {
      local_only: true,
      microdata_risk_level: report.microdata.riskLevel,
      participant_rows_detected: report.microdata.isParticipantLevelLikely,
      microdata_signals: report.microdata.signals.map((s) => ({
        id: s.id,
        severity: s.severity,
        label: s.label[locale],
        matched_columns: s.matchedColumns,
      })),
      masking_threshold: report.threshold,
      mask_token: report.maskToken,
      secondary_suppression_applied: report.applySecondarySuppression,
      unresolved_secondary_risks: report.unresolvedSecondaryRisks.length,
      d130_ready: report.d130Ready,
    },
    summary: {
      rows: report.maskedRows.length,
      columns: report.headers.length,
      count_columns: report.countColumns,
      total_rows_detected: report.totalRowIndices.length,
      total_columns_detected: report.totalColIndices.length,
      primary_masked_count: report.primarySuppressed.length,
      secondary_masked_count: report.secondarySuppressed.length,
    },
    masked_cells: report.allSuppressed.map((c) => ({
      row_index: c.rowIndex,
      col_index: c.colIndex,
      row_label: c.rowLabel,
      col_label: c.colLabel,
      suppression_type: c.reason,
      masked_value: c.maskedValue,
    })),
    headers: report.headers,
    rows: sealedRows,
  };

  return JSON.stringify(payload, null, 2);
}

export function buildMaskingAuditMarkdown(
  report: MaskingReport,
  locale: Locale
): string {
  const isEn = locale === "en";
  const date = new Date().toISOString().slice(0, 10);

  const riskLabel = (level: MicrodataRiskLevel) => {
    if (level === "critical") {
      return isEn
        ? "CRITICAL — Individual participant rows detected"
        : "CRITIQUE — Lignes individuelles de participants détectées";
    }
    if (level === "suspect") {
      return isEn
        ? "SUSPECT — Verify table is aggregated"
        : "SUSPECT — Vérifier que le tableau est agrégé";
    }
    return isEn
      ? "OK — No participant microdata signature detected"
      : "OK — Aucune signature de microdonnées détectée";
  };

  const lines: string[] = [
    isEn
      ? `# Cell Suppression & Microdata Audit Report (${date})`
      : `# Rapport d'audit de masquage & détection de microdonnées (${date})`,
    "",
    isEn
      ? `Generated 100% locally in browser via **Pollinea Académie (OT05)**.`
      : `Généré 100 % localement dans le navigateur via **Pollinea Académie (OT05)**.`,
    "",
    isEn ? "## Summary" : "## Synthèse",
    "",
    isEn
      ? `- **Table:** ${report.tableTitle}\n- **Source format:** ${report.sourceFormat.toUpperCase()}\n- **Dimensions:** ${report.maskedRows.length} rows × ${report.headers.length} columns\n- **Microdata screening:** ${riskLabel(report.microdata.riskLevel)}\n- **Suppression threshold:** 1 ≤ n < ${report.threshold} (token: \`${report.maskToken}\`)\n- **Primary suppressed cells:** ${report.primarySuppressed.length}\n- **Secondary (complementary) suppressed cells:** ${report.secondarySuppressed.length}\n- **Unresolved back-calculation risks:** ${report.unresolvedSecondaryRisks.length}\n- **D130 Sealed Summary Ready:** ${report.d130Ready ? "Yes" : "No"}`
      : `- **Tableau :** ${report.tableTitle}\n- **Format source :** ${report.sourceFormat.toUpperCase()}\n- **Dimensions :** ${report.maskedRows.length} lignes × ${report.headers.length} colonnes\n- **Détection microdonnées :** ${riskLabel(report.microdata.riskLevel)}\n- **Seuil de masquage :** 1 ≤ n < ${report.threshold} (jeton : \`${report.maskToken}\`)\n- **Cellules masquées (primaire) :** ${report.primarySuppressed.length}\n- **Cellules masquées (secondaire / complémentaire) :** ${report.secondarySuppressed.length}\n- **Risques résiduels de déduction par soustraction :** ${report.unresolvedSecondaryRisks.length}\n- **Prêt pour import scellé D130 :** ${report.d130Ready ? "Oui" : "Non"}`,
  ];

  if (report.microdata.signals.length > 0) {
    lines.push(
      "",
      isEn ? "## Microdata Guardrail Alerts" : "## Alertes du détecteur de microdonnées",
      ""
    );
    for (const s of report.microdata.signals) {
      lines.push(`- **[${s.severity.toUpperCase()}] ${s.label[locale]}** — ${s.detail[locale]}`);
    }
  }

  lines.push(
    "",
    isEn
      ? `## Suppressed Cells Register (${report.allSuppressed.length})`
      : `## Registre des cellules masquées (${report.allSuppressed.length})`,
    ""
  );

  if (report.allSuppressed.length === 0) {
    lines.push(
      isEn
        ? "No count cells required suppression at this threshold."
        : "Aucune cellule d'effectif n'a nécessité de masquage à ce seuil."
    );
  } else {
    lines.push(
      isEn
        ? "| Row | Column | Suppression type | Output token |"
        : "| Ligne | Colonne | Type de masquage | Valeur exportée |",
      "| --- | --- | --- | --- |"
    );
    for (const c of report.allSuppressed) {
      const kind =
        c.reason === "primary"
          ? isEn
            ? `Primary (1 ≤ n < ${report.threshold})`
            : `Primaire (1 ≤ n < ${report.threshold})`
          : isEn
            ? "Secondary (anti-back-calculation)"
            : "Secondaire (anti-soustraction)";
      lines.push(`| ${c.rowLabel} | ${c.colLabel} | ${kind} | \`${c.maskedValue}\` |`);
    }
    lines.push(
      "",
      isEn
        ? "> Note: Exact raw counts for suppressed cells are intentionally omitted from this audit report to avoid re-disclosure."
        : "> Remarque : Les effectifs bruts des cellules masquées sont volontairement omis de ce rapport d'audit afin d'éviter toute re-divulgation."
    );
  }

  if (report.secondaryRisks.length > 0) {
    lines.push(
      "",
      isEn
        ? "## Secondary Suppression (Back-Calculation) Analysis"
        : "## Analyse du masquage secondaire (risque de soustraction)",
      ""
    );
    for (const rk of report.secondaryRisks) {
      const axisLabel =
        rk.axis === "row"
          ? isEn
            ? `Row "${rk.label}"`
            : `Ligne « ${rk.label} »`
          : isEn
            ? `Column "${rk.label}"`
            : `Colonne « ${rk.label} »`;
      const status = rk.resolved
        ? isEn
          ? "RESOLVED (complementary cell masked)"
          : "RÉSOLU (cellule complémentaire masquée)"
        : isEn
          ? "AT RISK (single masked cell with visible total)"
          : "À RISQUE (1 seule cellule masquée avec total visible)";
      lines.push(
        `- **${axisLabel}** (${isEn ? "margin" : "marge"}: ${rk.totalLabel}) — ${status}`
      );
    }
  }

  lines.push(
    "",
    isEn ? "## Masked Table (Ready for Sharing)" : "## Tableau masqué (prêt à partager)",
    ""
  );
  const escMd = (s: string) => s.replace(/\|/g, "\\|");
  lines.push(
    `| ${report.headers.map(escMd).join(" | ")} |`,
    `| ${report.headers.map(() => "---").join(" | ")} |`
  );
  for (const row of report.maskedRows) {
    lines.push(`| ${row.map(escMd).join(" | ")} |`);
  }

  return lines.join("\n");
}
