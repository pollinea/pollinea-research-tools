import type { Locale } from "./i18n.ts";

export type AuditStatus =
  | "verified"
  | "retracted"
  | "mismatch"
  | "doi_broken"
  | "not_found";

export interface ParsedReference {
  index: number;
  raw: string;
  sourceFormat: "bibtex" | "text";
  citeKey?: string;
  entryType?: string;
  doi?: string;
  title?: string;
  year?: number;
  firstAuthor?: string;
  rawBibtex?: string;
}

export interface OfficialWorkMetadata {
  source: "openalex" | "crossref" | "both";
  openalexId?: string;
  doi?: string;
  title: string;
  year?: number;
  authors: string[];
  venue?: string;
  citedByCount?: number;
  isRetracted: boolean;
  retractionNote?: string;
  isOpenAccess?: boolean;
  openAccessUrl?: string;
  workType?: string;
}

export interface ReferenceAuditResult {
  input: ParsedReference;
  status: AuditStatus;
  confidence: number; // 0..100
  reasons: string[];
  official?: OfficialWorkMetadata;
  suggestedAlternative?: OfficialWorkMetadata;
  errorMessage?: string;
}

export interface OrcidWorkItem {
  id: string;
  doi?: string;
  title: string;
  year?: number;
  venue?: string;
  citedByCount: number;
  isOpenAccess: boolean;
  openAccessUrl?: string;
  isRetracted: boolean;
  citesUrl: string;
}

export interface OrcidImpactReport {
  orcid: string;
  displayName: string;
  institution?: string;
  countryCode?: string;
  worksCount: number;
  citedByCount: number;
  hIndex: number;
  i10Index: number;
  openAccessRate: number; // 0..100 across fetched works
  openalexProfileUrl: string;
  works: OrcidWorkItem[];
}

const OPENALEX_SELECT =
  "id,doi,title,publication_year,is_retracted,cited_by_count,open_access,primary_location,authorships,type";
const OPENALEX_MAILTO = "academie@pollinea.app";

export const DEMO_REFERENCES_TEXT: Record<Locale, string> = {
  fr: `1. Ioannidis, J. P. A. (2005). Why Most Published Research Findings Are False. PLoS Medicine, 2(8), e124. https://doi.org/10.1371/journal.pmed.0020124
2. Wakefield, A. J., Murch, S. H., Anthony, A., et al. (1998). Ileal-lymphoid-nodular hyperplasia, non-specific colitis, and pervasive developmental disorder in children. The Lancet, 351(9103), 637-641. https://doi.org/10.1016/S0140-6736(97)11096-0
3. Cohen, J. (1965). A Coefficient of Agreement for Nominal Scales. Educational and Psychological Measurement, 20(1), 37-46. https://doi.org/10.1177/001316446002000104
4. Vaswani, A., Shazeer, N., Parmar, N., et al. (2017). Attention Is All You Need. Advances in Neural Information Processing Systems, 30. https://doi.org/10.48550/arXiv.1706.03762
5. Bouchard, C. (2023). Automated bias auditing in longitudinal clinical trials. Journal of Digital Health Methods, 12(4), 210-228. https://doi.org/10.1037/amp0099999
6. Tremblay, M., & Gagnon, L. (2024). Neural cognitive scaffolds for automated qualitative coding in Quebec universities. Journal of Applied Qualitative AI, 18(2), 112-134.`,
  en: `1. Ioannidis, J. P. A. (2005). Why Most Published Research Findings Are False. PLoS Medicine, 2(8), e124. https://doi.org/10.1371/journal.pmed.0020124
2. Wakefield, A. J., Murch, S. H., Anthony, A., et al. (1998). Ileal-lymphoid-nodular hyperplasia, non-specific colitis, and pervasive developmental disorder in children. The Lancet, 351(9103), 637-641. https://doi.org/10.1016/S0140-6736(97)11096-0
3. Cohen, J. (1965). A Coefficient of Agreement for Nominal Scales. Educational and Psychological Measurement, 20(1), 37-46. https://doi.org/10.1177/001316446002000104
4. Vaswani, A., Shazeer, N., Parmar, N., et al. (2017). Attention Is All You Need. Advances in Neural Information Processing Systems, 30. https://doi.org/10.48550/arXiv.1706.03762
5. Bouchard, C. (2023). Automated bias auditing in longitudinal clinical trials. Journal of Digital Health Methods, 12(4), 210-228. https://doi.org/10.1037/amp0099999
6. Tremblay, M., & Gagnon, L. (2024). Neural cognitive scaffolds for automated qualitative coding in Quebec universities. Journal of Applied Qualitative AI, 18(2), 112-134.`,
};

export const DEMO_BIBTEX = `@article{ioannidis2005false,
  author = {Ioannidis, John P. A.},
  title = {Why Most Published Research Findings Are False},
  journal = {PLoS Medicine},
  year = {2005},
  volume = {2},
  number = {8},
  pages = {e124}
}

@article{cohen1960kappa,
  author = {Cohen, Jacob},
  title = {A Coefficient of Agreement for Nominal Scales},
  journal = {Educational and Psychological Measurement},
  year = {1960},
  volume = {20},
  number = {1},
  pages = {37--46},
  doi = {10.1177/001316446002000104}
}

@article{wakefield1998retracted,
  author = {Wakefield, A. J. and Murch, S. H. and Anthony, A.},
  title = {Ileal-lymphoid-nodular hyperplasia, non-specific colitis, and pervasive developmental disorder in children},
  journal = {The Lancet},
  year = {1998},
  doi = {10.1016/S0140-6736(97)11096-0}
}

@article{tremblay2024hallucinated,
  author = {Tremblay, Marc and Gagnon, Lucie},
  title = {Neural cognitive scaffolds for automated qualitative coding in Quebec universities},
  journal = {Journal of Applied Qualitative AI},
  year = {2024}
}`;

export const DEMO_ORCID = "0000-0001-6797-5476";

export function cleanDoi(raw: string): string {
  let doi = raw.trim();
  doi = doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
  doi = doi.replace(/^doi:\s*/i, "");
  // Strip trailing punctuation while preserving balanced parentheses inside DOIs like 10.1016/S0140-6736(97)11096-0
  while (/[.,;:\s}\]]$/.test(doi)) {
    doi = doi.slice(0, -1);
  }
  while (doi.endsWith(")")) {
    const opens = (doi.match(/\(/g) || []).length;
    const closes = (doi.match(/\)/g) || []).length;
    if (closes > opens) {
      doi = doi.slice(0, -1);
    } else {
      break;
    }
  }
  return doi.trim();
}

export function extractDoi(text: string): string | undefined {
  const match = text.match(/10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+/);
  if (!match) return undefined;
  const cleaned = cleanDoi(match[0]);
  return cleaned.length >= 8 ? cleaned : undefined;
}

function cleanLatex(str: string): string {
  return str
    .replace(/\\&/g, "&")
    .replace(/\\textendash/g, "-")
    .replace(/\\textemdash/g, "—")
    .replace(/\\['"`^~=.uvHc]\{?([A-Za-z])\}?/g, "$1")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractBibtexField(body: string, fieldName: string): string | undefined {
  const regex = new RegExp(`\\b${fieldName}\\s*=\\s*`, "i");
  const match = regex.exec(body);
  if (!match) return undefined;
  let pos = match.index + match[0].length;
  while (pos < body.length && /\s/.test(body[pos])) pos++;
  if (pos >= body.length) return undefined;

  const opener = body[pos];
  if (opener === "{") {
    let depth = 0;
    let out = "";
    for (let i = pos; i < body.length; i++) {
      const ch = body[i];
      if (ch === "{") {
        if (depth > 0) out += ch;
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0) break;
        out += ch;
      } else {
        out += ch;
      }
    }
    return cleanLatex(out);
  }
  if (opener === '"') {
    let out = "";
    for (let i = pos + 1; i < body.length; i++) {
      const ch = body[i];
      if (ch === '"' && body[i - 1] !== "\\") break;
      out += ch;
    }
    return cleanLatex(out);
  }
  const rest = body.slice(pos).match(/^([^,\n}\r]+)/);
  return rest ? cleanLatex(rest[1]) : undefined;
}

function parseBibtexEntries(raw: string): ParsedReference[] {
  const entries: ParsedReference[] = [];
  const headerRegex = /@([a-zA-Z]+)\s*\{\s*([^,\s]+)\s*,/g;
  let match: RegExpExecArray | null;
  let idx = 1;

  while ((match = headerRegex.exec(raw)) !== null) {
    const entryType = match[1].toLowerCase();
    if (["comment", "preamble", "string"].includes(entryType)) continue;
    const citeKey = match[2].trim();
    const startIdx = match.index;
    let depth = 0;
    let endIdx = startIdx;
    let started = false;
    for (let i = startIdx; i < raw.length; i++) {
      if (raw[i] === "{") {
        depth++;
        started = true;
      } else if (raw[i] === "}") {
        depth--;
        if (started && depth === 0) {
          endIdx = i + 1;
          break;
        }
      }
    }
    if (endIdx <= startIdx) continue;
    const block = raw.slice(startIdx, endIdx);
    const body = block.slice(match[0].length, -1);

    const title = extractBibtexField(body, "title");
    const doiRaw = extractBibtexField(body, "doi") || extractDoi(body);
    const doi = doiRaw ? cleanDoi(doiRaw) : undefined;
    const yearStr = extractBibtexField(body, "year");
    const yearNum = yearStr ? Number.parseInt(yearStr.slice(0, 4), 10) : NaN;
    const authorField = extractBibtexField(body, "author");
    const firstAuthor = authorField
      ? authorField.split(/\s+and\s+/i)[0]?.split(",")[0]?.trim().split(/\s+/).slice(-1)[0]
      : undefined;

    entries.push({
      index: idx++,
      raw: `${authorField ? `${authorField} ` : ""}${Number.isFinite(yearNum) ? `(${yearNum}). ` : ""}${title || citeKey}`,
      sourceFormat: "bibtex",
      citeKey,
      entryType,
      doi: doi && doi.startsWith("10.") ? doi : undefined,
      title,
      year: Number.isFinite(yearNum) && yearNum >= 1800 && yearNum <= 2100 ? yearNum : undefined,
      firstAuthor,
      rawBibtex: block,
    });
  }

  return entries;
}

function guessTitleAndAuthorFromText(line: string): {
  title?: string;
  year?: number;
  firstAuthor?: string;
} {
  const cleaned = line
    .replace(/^\s*(\[\d+\]|\d+[.)]|[-•*])\s+/, "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/\bdoi:\s*\S+/gi, "")
    .trim();

  const yearMatch = cleaned.match(/\((18\d{2}|19\d{2}|20\d{2})[a-z]?\)|\b(18\d{2}|19\d{2}|20\d{2})\b/);
  const year = yearMatch
    ? Number.parseInt(yearMatch[1] || yearMatch[2], 10)
    : undefined;

  let firstAuthor: string | undefined;
  let title: string | undefined;

  const apaSplit = cleaned.match(/^(.+?)\((18\d{2}|19\d{2}|20\d{2})[a-z]?\)\.?\s+(.+)$/);
  if (apaSplit) {
    const authorChunk = apaSplit[1].trim();
    const afterYear = apaSplit[3].trim();
    firstAuthor = authorChunk.split(/[,&;]/)[0]?.trim().split(/\s+/)[0];
    // Title usually ends at the first period followed by a capital letter or end of string
    const titlePart = afterYear.split(/\.\s+(?=[A-ZÉÈÊÀÂÎÔÛÇa-z])/)[0];
    if (titlePart && titlePart.length >= 8) {
      title = titlePart.replace(/[.?!]+$/, "").trim();
    }
  } else {
    // Fallback: split sentences and pick the longest chunk that looks like a title
    const parts = cleaned
      .split(/\.\s+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    if (parts.length > 0) {
      firstAuthor = parts[0].split(/[,&;]/)[0]?.trim().split(/\s+/)[0];
    }
    if (parts.length >= 2) {
      title = parts[1].replace(/[.?!]+$/, "").trim();
    } else if (cleaned.length >= 10) {
      title = cleaned;
    }
  }

  if (firstAuthor) {
    firstAuthor = firstAuthor.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ-]/g, "");
    if (firstAuthor.length < 2) firstAuthor = undefined;
  }

  return { title, year, firstAuthor };
}

export function parseReferencesInput(raw: string): ParsedReference[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  if (/@[a-zA-Z]+\s*\{/.test(trimmed)) {
    const bib = parseBibtexEntries(trimmed);
    if (bib.length > 0) return bib;
  }

  // Decide whether input is separated by blank lines (multi-line references) or one per line
  const hasBlankLines = /\r?\n\s*\r?\n/.test(trimmed);
  const rawChunks = hasBlankLines
    ? trimmed.split(/\r?\n\s*\r?\n/)
    : trimmed.split(/\r?\n/);

  const entries: ParsedReference[] = [];
  let idx = 1;
  for (const chunk of rawChunks) {
    const normalized = chunk.replace(/\s+/g, " ").trim();
    if (normalized.length < 8) continue;
    const doi = extractDoi(normalized);
    const { title, year, firstAuthor } = guessTitleAndAuthorFromText(normalized);
    entries.push({
      index: idx++,
      raw: normalized,
      sourceFormat: "text",
      doi,
      title,
      year,
      firstAuthor,
    });
  }

  return entries;
}

function normalizeTokens(text: string): string[] {
  const stopwords = new Set([
    "the",
    "and",
    "for",
    "with",
    "from",
    "that",
    "this",
    "into",
    "les",
    "des",
    "une",
    "dans",
    "pour",
    "avec",
    "sur",
    "par",
    "que",
    "qui",
    "aux",
  ]);
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopwords.has(w));
}

export function titleSimilarity(a?: string, b?: string): number {
  if (!a || !b) return 0;
  const tokensA = new Set(normalizeTokens(a));
  const tokensB = new Set(normalizeTokens(b));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;

  let intersection = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) intersection++;
  }
  const union = new Set([...tokensA, ...tokensB]).size;
  const jaccard = union > 0 ? intersection / union : 0;
  const minSize = Math.min(tokensA.size, tokensB.size);
  const containment = minSize > 0 ? intersection / minSize : 0;
  // Blend Jaccard and containment (handles subtitles gracefully)
  return Math.max(jaccard, containment * 0.85);
}

function authorMatches(firstAuthor: string | undefined, authors: string[]): boolean {
  if (!firstAuthor || authors.length === 0) return false;
  const normTarget = firstAuthor
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return authors.some((a) =>
    a
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .includes(normTarget)
  );
}

interface OpenAlexRawWork {
  id?: string;
  doi?: string | null;
  title?: string | null;
  publication_year?: number | null;
  is_retracted?: boolean;
  cited_by_count?: number;
  type?: string;
  open_access?: {
    is_oa?: boolean;
    oa_url?: string | null;
  };
  primary_location?: {
    source?: {
      display_name?: string | null;
    } | null;
  } | null;
  authorships?: Array<{
    author?: {
      display_name?: string | null;
    } | null;
  }>;
}

function mapOpenAlexWork(w: OpenAlexRawWork): OfficialWorkMetadata {
  const title = (w.title || "").trim();
  const isTitleRetracted = /^\s*(retracted|withdrawn)\s*[:[\-(]/i.test(title);
  return {
    source: "openalex",
    openalexId: w.id,
    doi: w.doi ? cleanDoi(w.doi) : undefined,
    title: title || "Untitled",
    year: typeof w.publication_year === "number" ? w.publication_year : undefined,
    authors: (w.authorships || [])
      .map((a) => a.author?.display_name || "")
      .filter(Boolean)
      .slice(0, 8),
    venue: w.primary_location?.source?.display_name || undefined,
    citedByCount:
      typeof w.cited_by_count === "number" ? w.cited_by_count : undefined,
    isRetracted: Boolean(w.is_retracted || isTitleRetracted),
    retractionNote:
      w.is_retracted || isTitleRetracted
        ? "Signalé comme rétracté dans OpenAlex"
        : undefined,
    isOpenAccess: Boolean(w.open_access?.is_oa),
    openAccessUrl: w.open_access?.oa_url || undefined,
    workType: w.type,
  };
}

interface CrossrefRawMessage {
  DOI?: string;
  title?: string[];
  type?: string;
  author?: Array<{ given?: string; family?: string; name?: string }>;
  "container-title"?: string[];
  issued?: { "date-parts"?: number[][] };
  "is-referenced-by-count"?: number;
  "update-to"?: Array<{ type?: string; label?: string }>;
  relation?: Record<string, unknown>;
}

function mapCrossrefWork(m: CrossrefRawMessage): OfficialWorkMetadata {
  const title = (m.title?.[0] || "").replace(/<[^>]+>/g, "").trim();
  const updateRetracted = (m["update-to"] || []).some((u) =>
    /retract|withdraw/i.test(`${u.type || ""} ${u.label || ""}`)
  );
  const relationRetracted = Boolean(
    m.relation &&
      Object.keys(m.relation).some((k) => /retract/i.test(k))
  );
  const titleRetracted = /^\s*(retracted|withdrawn)\s*[:[\-(]/i.test(title);
  const isRetracted =
    updateRetracted ||
    relationRetracted ||
    titleRetracted ||
    m.type === "retraction";

  const year = m.issued?.["date-parts"]?.[0]?.[0];
  const authors = (m.author || [])
    .map((a) =>
      a.name
        ? a.name
        : [a.given, a.family].filter(Boolean).join(" ").trim()
    )
    .filter(Boolean)
    .slice(0, 8);

  return {
    source: "crossref",
    doi: m.DOI ? cleanDoi(m.DOI) : undefined,
    title: title || "Untitled",
    year: typeof year === "number" ? year : undefined,
    authors,
    venue: m["container-title"]?.[0] || undefined,
    citedByCount:
      typeof m["is-referenced-by-count"] === "number"
        ? m["is-referenced-by-count"]
        : undefined,
    isRetracted,
    retractionNote: isRetracted
      ? "Signalé comme rétracté dans Crossref"
      : undefined,
    workType: m.type,
  };
}

async function fetchOpenAlexByDoi(
  doi: string,
  signal?: AbortSignal
): Promise<OfficialWorkMetadata | null> {
  const url = `https://api.openalex.org/works/https://doi.org/${encodeURIComponent(
    doi
  )}?select=${OPENALEX_SELECT}&mailto=${encodeURIComponent(OPENALEX_MAILTO)}`;
  const res = await fetch(url, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as OpenAlexRawWork;
  if (!data || !data.id) return null;
  return mapOpenAlexWork(data);
}

async function fetchCrossrefByDoi(
  doi: string,
  signal?: AbortSignal
): Promise<OfficialWorkMetadata | null> {
  const url = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;
  const res = await fetch(url, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { message?: CrossrefRawMessage };
  if (!data?.message) return null;
  return mapCrossrefWork(data.message);
}

async function searchOpenAlexWorks(
  query: string,
  signal?: AbortSignal
): Promise<OfficialWorkMetadata[]> {
  const cleanQuery = query.trim().slice(0, 220);
  if (cleanQuery.length < 6) return [];
  const url = `https://api.openalex.org/works?search=${encodeURIComponent(
    cleanQuery
  )}&per-page=4&select=${OPENALEX_SELECT}&mailto=${encodeURIComponent(
    OPENALEX_MAILTO
  )}`;
  const res = await fetch(url, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { results?: OpenAlexRawWork[] };
  return (data.results || []).map(mapOpenAlexWork);
}

async function searchCrossrefWorks(
  query: string,
  signal?: AbortSignal
): Promise<OfficialWorkMetadata[]> {
  const cleanQuery = query.trim().slice(0, 220);
  if (cleanQuery.length < 6) return [];
  const url = `https://api.crossref.org/works?query.bibliographic=${encodeURIComponent(
    cleanQuery
  )}&rows=3`;
  const res = await fetch(url, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    message?: { items?: CrossrefRawMessage[] };
  };
  return (data.message?.items || []).map(mapCrossrefWork);
}

function mergeOfficial(
  oa: OfficialWorkMetadata | null,
  cr: OfficialWorkMetadata | null
): OfficialWorkMetadata | null {
  if (oa && cr) {
    return {
      source: "both",
      openalexId: oa.openalexId,
      doi: oa.doi || cr.doi,
      title: oa.title || cr.title,
      year: oa.year ?? cr.year,
      authors: oa.authors.length > 0 ? oa.authors : cr.authors,
      venue: oa.venue || cr.venue,
      citedByCount: oa.citedByCount ?? cr.citedByCount,
      isRetracted: oa.isRetracted || cr.isRetracted,
      retractionNote: oa.retractionNote || cr.retractionNote,
      isOpenAccess: oa.isOpenAccess,
      openAccessUrl: oa.openAccessUrl,
      workType: oa.workType || cr.workType,
    };
  }
  return oa || cr;
}

export async function auditSingleReference(
  parsed: ParsedReference,
  locale: Locale,
  signal?: AbortSignal
): Promise<ReferenceAuditResult> {
  const isEn = locale === "en";
  const reasons: string[] = [];

  try {
    // Path A: Reference includes a DOI
    if (parsed.doi) {
      const [oaResult, crResult] = await Promise.all([
        fetchOpenAlexByDoi(parsed.doi, signal).catch(() => null),
        fetchCrossrefByDoi(parsed.doi, signal).catch(() => null),
      ]);
      const official = mergeOfficial(oaResult, crResult);

      if (!official) {
        // DOI does not exist in OpenAlex or Crossref — check if title exists under another DOI
        let suggestedAlternative: OfficialWorkMetadata | undefined;
        if (parsed.title && parsed.title.length >= 12) {
          const candidates = await searchOpenAlexWorks(parsed.title, signal).catch(
            () => []
          );
          const best = candidates
            .map((c) => ({ c, sim: titleSimilarity(parsed.title, c.title) }))
            .sort((a, b) => b.sim - a.sim)[0];
          if (best && best.sim >= 0.72) {
            suggestedAlternative = best.c;
          }
        }

        reasons.push(
          isEn
            ? `DOI ${parsed.doi} was not found in OpenAlex or Crossref.`
            : `Le DOI ${parsed.doi} est introuvable dans OpenAlex et Crossref.`
        );
        if (suggestedAlternative?.doi) {
          reasons.push(
            isEn
              ? `A matching title exists under DOI ${suggestedAlternative.doi}.`
              : `Un article au titre proche existe sous le DOI ${suggestedAlternative.doi}.`
          );
        }

        return {
          input: parsed,
          status: "doi_broken",
          confidence: 95,
          reasons,
          suggestedAlternative,
        };
      }

      if (official.isRetracted) {
        reasons.push(
          isEn
            ? "This article is flagged as RETRACTED in scholarly registries."
            : "Cet article est signalé comme RÉTRACTÉ dans les registres scientifiques."
        );
        return {
          input: parsed,
          status: "retracted",
          confidence: 99,
          reasons,
          official,
        };
      }

      // Verify metadata consistency (year & title)
      let hasMismatch = false;
      if (
        parsed.year &&
        official.year &&
        Math.abs(parsed.year - official.year) > 1
      ) {
        hasMismatch = true;
        reasons.push(
          isEn
            ? `Year mismatch: cited as ${parsed.year}, official record is ${official.year}.`
            : `Écart d'année : cité comme ${parsed.year}, année officielle ${official.year}.`
        );
      }

      const sim = parsed.title
        ? titleSimilarity(parsed.title, official.title)
        : 1;
      if (parsed.title && parsed.title.length >= 12 && sim < 0.48) {
        hasMismatch = true;
        reasons.push(
          isEn
            ? `Title differs noticeably from the official DOI record (${Math.round(sim * 100)}% overlap).`
            : `Le titre cité diffère sensiblement de l'enregistrement officiel du DOI (${Math.round(sim * 100)} % de recouvrement).`
        );
      }

      if (hasMismatch) {
        return {
          input: parsed,
          status: "mismatch",
          confidence: 82,
          reasons,
          official,
        };
      }

      reasons.push(
        isEn
          ? `DOI resolved and verified (${official.source === "both" ? "OpenAlex + Crossref" : official.source}).`
          : `DOI résolu et confirmé (${official.source === "both" ? "OpenAlex + Crossref" : official.source}).`
      );
      return {
        input: parsed,
        status: "verified",
        confidence: 98,
        reasons,
        official,
      };
    }

    // Path B: No DOI provided — search OpenAlex then Crossref
    const searchQuery =
      parsed.title && parsed.title.length >= 12 ? parsed.title : parsed.raw;
    let candidates = await searchOpenAlexWorks(searchQuery, signal).catch(
      () => []
    );
    if (candidates.length === 0) {
      candidates = await searchCrossrefWorks(searchQuery, signal).catch(
        () => []
      );
    }

    const scored = candidates
      .map((work) => {
        const tSim = titleSimilarity(parsed.title || parsed.raw, work.title);
        const aMatch = authorMatches(parsed.firstAuthor, work.authors);
        const yDiff =
          parsed.year && work.year ? Math.abs(parsed.year - work.year) : null;
        let score = tSim * 0.78;
        if (aMatch) score += 0.14;
        if (yDiff === 0) score += 0.1;
        else if (yDiff === 1) score += 0.05;
        else if (yDiff !== null && yDiff > 2) score -= 0.12;
        return { work, tSim, aMatch, yDiff, score };
      })
      .sort((a, b) => b.score - a.score);

    const best = scored[0];
    if (!best || best.tSim < 0.45) {
      reasons.push(
        isEn
          ? "No reliable match found in OpenAlex or Crossref. Verify manually (possible AI hallucination, unpublished work, or unindexed book)."
          : "Aucune correspondance fiable trouvée dans OpenAlex ou Crossref. Vérifiez manuellement (possible hallucination IA, rapport gris ou ouvrage non indexé)."
      );
      return {
        input: parsed,
        status: "not_found",
        confidence: 85,
        reasons,
      };
    }

    if (best.work.isRetracted && best.tSim >= 0.68) {
      reasons.push(
        isEn
          ? "Matched article is flagged as RETRACTED in scholarly registries."
          : "L'article correspondant est signalé comme RÉTRACTÉ dans les registres scientifiques."
      );
      return {
        input: parsed,
        status: "retracted",
        confidence: Math.round(Math.min(99, best.tSim * 100)),
        reasons,
        official: best.work,
      };
    }

    const yearOff = best.yDiff !== null && best.yDiff > 1;
    if (best.tSim >= 0.72 && !yearOff) {
      reasons.push(
        best.work.doi
          ? isEn
            ? `Matched by title (${Math.round(best.tSim * 100)}%). Official DOI recovered: ${best.work.doi}.`
            : `Retrouvée par titre (${Math.round(best.tSim * 100)} %). DOI officiel récupéré : ${best.work.doi}.`
          : isEn
            ? `Matched by title (${Math.round(best.tSim * 100)}%) in scholarly registry.`
            : `Retrouvée par titre (${Math.round(best.tSim * 100)} %) dans les bases ouvertes.`
      );
      return {
        input: parsed,
        status: "verified",
        confidence: Math.round(Math.min(96, best.tSim * 100)),
        reasons,
        official: best.work,
      };
    }

    if (yearOff) {
      reasons.push(
        isEn
          ? `Year mismatch: cited as ${parsed.year}, closest match is ${best.work.year}.`
          : `Écart d'année : cité comme ${parsed.year}, correspondance la plus proche en ${best.work.year}.`
      );
    } else {
      reasons.push(
        isEn
          ? `Partial title match (${Math.round(best.tSim * 100)}%) — confirm authors and venue manually.`
          : `Correspondance partielle du titre (${Math.round(best.tSim * 100)} %) — confirmez auteurs et revue manuellement.`
      );
    }

    return {
      input: parsed,
      status: "mismatch",
      confidence: Math.round(best.tSim * 100),
      reasons,
      official: best.work,
    };
  } catch (err) {
    if ((err as Error)?.name === "AbortError") {
      throw err;
    }
    return {
      input: parsed,
      status: "not_found",
      confidence: 0,
      reasons: [
        isEn
          ? "Network error while contacting OpenAlex / Crossref."
          : "Erreur réseau lors de l'interrogation d'OpenAlex / Crossref.",
      ],
      errorMessage: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export function normalizeOrcid(raw: string): string | null {
  const cleaned = raw
    .trim()
    .replace(/^https?:\/\/orcid\.org\//i, "")
    .replace(/\s+/g, "")
    .toUpperCase();
  if (/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(cleaned)) {
    return cleaned;
  }
  if (/^\d{15}[\dX]$/.test(cleaned)) {
    return `${cleaned.slice(0, 4)}-${cleaned.slice(4, 8)}-${cleaned.slice(8, 12)}-${cleaned.slice(12, 16)}`;
  }
  return null;
}

export async function fetchOrcidImpact(
  orcidInput: string,
  signal?: AbortSignal
): Promise<OrcidImpactReport> {
  const orcid = normalizeOrcid(orcidInput);
  if (!orcid) {
    throw new Error("INVALID_ORCID");
  }

  const authorUrl = `https://api.openalex.org/authors?filter=orcid:${encodeURIComponent(
    orcid
  )}&per-page=1&mailto=${encodeURIComponent(
    OPENALEX_MAILTO
  )}&select=id,orcid,display_name,works_count,cited_by_count,summary_stats,last_known_institutions`;

  let authorRes = await fetch(authorUrl, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (authorRes.status === 429) {
    await new Promise((r) => setTimeout(r, 1200));
    authorRes = await fetch(authorUrl, {
      signal,
      headers: { Accept: "application/json" },
    });
  }
  if (authorRes.status === 429) {
    throw new Error("RATE_LIMITED");
  }
  if (!authorRes.ok) {
    throw new Error("ORCID_NOT_FOUND");
  }
  const authorPayload = (await authorRes.json()) as {
    results?: Array<{
      id: string;
      display_name: string;
      works_count?: number;
      cited_by_count?: number;
      summary_stats?: { h_index?: number; i10_index?: number };
      last_known_institutions?: Array<{
        display_name?: string;
        country_code?: string;
      }>;
    }>;
  };
  const author = authorPayload.results?.[0];
  if (!author || !author.id) {
    throw new Error("ORCID_NOT_FOUND");
  }

  const shortAuthorId = author.id.replace("https://openalex.org/", "");
  const worksRes = await fetch(
    `https://api.openalex.org/works?filter=author.id:${shortAuthorId}&sort=cited_by_count:desc&per-page=50&select=${OPENALEX_SELECT}&mailto=${encodeURIComponent(
      OPENALEX_MAILTO
    )}`,
    { signal, headers: { Accept: "application/json" } }
  );

  const worksJson = worksRes.ok
    ? ((await worksRes.json()) as { results?: OpenAlexRawWork[] })
    : { results: [] };

  const works: OrcidWorkItem[] = (worksJson.results || []).map((w) => {
    const mapped = mapOpenAlexWork(w);
    const shortWorkId = (mapped.openalexId || "").replace(
      "https://openalex.org/",
      ""
    );
    return {
      id: shortWorkId || mapped.doi || mapped.title,
      doi: mapped.doi,
      title: mapped.title,
      year: mapped.year,
      venue: mapped.venue,
      citedByCount: mapped.citedByCount ?? 0,
      isOpenAccess: Boolean(mapped.isOpenAccess),
      openAccessUrl: mapped.openAccessUrl,
      isRetracted: mapped.isRetracted,
      citesUrl: shortWorkId
        ? `https://openalex.org/works?filter=cites:${shortWorkId}`
        : `https://openalex.org/authors/${shortAuthorId}`,
    };
  });

  const oaCount = works.filter((w) => w.isOpenAccess).length;
  const openAccessRate =
    works.length > 0 ? Math.round((oaCount / works.length) * 100) : 0;

  return {
    orcid,
    displayName: author.display_name || orcid,
    institution: author.last_known_institutions?.[0]?.display_name,
    countryCode: author.last_known_institutions?.[0]?.country_code,
    worksCount: author.works_count ?? works.length,
    citedByCount: author.cited_by_count ?? 0,
    hIndex: author.summary_stats?.h_index ?? 0,
    i10Index: author.summary_stats?.i10_index ?? 0,
    openAccessRate,
    openalexProfileUrl: `https://openalex.org/authors/${shortAuthorId}`,
    works,
  };
}

function csvCell(value: unknown): string {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  if (/[",;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildAuditCsv(
  results: ReferenceAuditResult[],
  locale: Locale
): string {
  const isEn = locale === "en";
  const header = isEn
    ? [
        "#",
        "Status",
        "Confidence (%)",
        "Input DOI",
        "Official DOI",
        "Cited Year",
        "Official Year",
        "Official Title",
        "Venue",
        "Citations",
        "Open Access",
        "Retracted",
        "Notes",
        "Raw Input",
      ]
    : [
        "#",
        "Statut",
        "Confiance (%)",
        "DOI fourni",
        "DOI officiel",
        "Année citée",
        "Année officielle",
        "Titre officiel",
        "Revue / Source",
        "Citations",
        "Libre accès",
        "Rétracté",
        "Constats",
        "Référence brute",
      ];

  const rows = results.map((r) => [
    r.input.index,
    r.status,
    r.confidence,
    r.input.doi || "",
    r.official?.doi || r.suggestedAlternative?.doi || "",
    r.input.year || "",
    r.official?.year || "",
    r.official?.title || "",
    r.official?.venue || "",
    r.official?.citedByCount ?? "",
    r.official?.isOpenAccess ? "Oui" : "Non",
    r.official?.isRetracted ? "OUI" : "Non",
    r.reasons.join(" | "),
    r.input.raw,
  ]);

  return (
    "\uFEFF" +
    [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")
  );
}

export function buildAuditMarkdown(
  results: ReferenceAuditResult[],
  locale: Locale
): string {
  const isEn = locale === "en";
  const date = new Date().toISOString().slice(0, 10);
  const counts = {
    verified: results.filter((r) => r.status === "verified").length,
    retracted: results.filter((r) => r.status === "retracted").length,
    mismatch: results.filter((r) => r.status === "mismatch").length,
    broken: results.filter(
      (r) => r.status === "doi_broken" || r.status === "not_found"
    ).length,
  };

  const lines: string[] = [
    isEn
      ? `# Bibliographic Audit Report (${date})`
      : `# Rapport d'audit bibliographique (${date})`,
    "",
    isEn
      ? `Generated locally in browser via **Pollinea Académie (OT01)** using OpenAlex & Crossref public APIs.`
      : `Généré localement dans le navigateur via **Pollinea Académie (OT01)** à partir des API publiques OpenAlex et Crossref.`,
    "",
    isEn
      ? `- **Total references:** ${results.length}\n- **Verified:** ${counts.verified}\n- **Retracted:** ${counts.retracted}\n- **Metadata mismatches / partial:** ${counts.mismatch}\n- **Broken DOI / Not found:** ${counts.broken}`
      : `- **Total analysé :** ${results.length}\n- **Vérifiées :** ${counts.verified}\n- **Articles rétractés :** ${counts.retracted}\n- **Écarts à vérifier :** ${counts.mismatch}\n- **DOI cassés / Introuvables :** ${counts.broken}`,
    "",
    isEn
      ? "| # | Status | Official DOI | Year | Title / Findings |"
      : "| # | Statut | DOI officiel | Année | Titre / Constats |",
    "| ---: | :--- | :--- | :---: | :--- |",
  ];

  for (const r of results) {
    const doi = r.official?.doi || r.suggestedAlternative?.doi || r.input.doi || "—";
    const year = r.official?.year || r.input.year || "—";
    const title = (r.official?.title || r.input.title || r.input.raw)
      .replace(/\|/g, "\\|")
      .slice(0, 120);
    const note = r.reasons.join(" ").replace(/\|/g, "\\|");
    lines.push(
      `| ${r.input.index} | \`${r.status}\` | ${doi} | ${year} | **${title}** — ${note} |`
    );
  }

  return lines.join("\n");
}

export function buildCleanBibtex(results: ReferenceAuditResult[]): string {
  const kept = results.filter((r) => r.status === "verified");
  if (kept.length === 0) return "";

  return kept
    .map((r) => {
      if (r.input.rawBibtex) {
        if (r.official?.doi && !/\bdoi\s*=/i.test(r.input.rawBibtex)) {
          return r.input.rawBibtex.replace(
            /\}\s*$/,
            `,\n  doi = {${r.official.doi}}\n}`
          );
        }
        return r.input.rawBibtex;
      }

      const firstSurname = (
        r.official?.authors?.[0]?.split(/\s+/).slice(-1)[0] ||
        r.input.firstAuthor ||
        "ref"
      )
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "");
      const year = r.official?.year || r.input.year || "nd";
      const key = `${firstSurname || "ref"}${year}_${r.input.index}`;
      const authors =
        r.official?.authors && r.official.authors.length > 0
          ? r.official.authors.join(" and ")
          : r.input.firstAuthor || "Unknown";

      const fields = [
        `  author = {${authors}}`,
        `  title = {${r.official?.title || r.input.title || r.input.raw}}`,
        r.official?.venue ? `  journal = {${r.official.venue}}` : null,
        r.official?.year ? `  year = {${r.official.year}}` : null,
        r.official?.doi ? `  doi = {${r.official.doi}}` : null,
      ].filter(Boolean);

      return `@article{${key},\n${fields.join(",\n")}\n}`;
    })
    .join("\n\n");
}

export function buildOrcidCsv(
  report: OrcidImpactReport,
  locale: Locale
): string {
  const isEn = locale === "en";
  const header = isEn
    ? ["Year", "Title", "Venue", "Citations", "Open Access", "DOI", "Citing Works URL"]
    : ["Année", "Titre", "Revue / Source", "Citations", "Libre accès", "DOI", "Lien travaux citants"];

  const rows = report.works.map((w) => [
    w.year || "",
    w.title,
    w.venue || "",
    w.citedByCount,
    w.isOpenAccess ? "Oui" : "Non",
    w.doi || "",
    w.citesUrl,
  ]);

  return (
    "\uFEFF" +
    [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")
  );
}

export function buildOrcidMarkdown(
  report: OrcidImpactReport,
  locale: Locale
): string {
  const isEn = locale === "en";
  const lines = [
    isEn
      ? `# OpenAlex Impact Snapshot — ${report.displayName} (${report.orcid})`
      : `# Rapport d'impact OpenAlex — ${report.displayName} (${report.orcid})`,
    "",
    isEn
      ? `- **Institution:** ${report.institution || "N/A"}\n- **Total works:** ${report.worksCount}\n- **Total citations:** ${report.citedByCount}\n- **h-index:** ${report.hIndex} · **i10-index:** ${report.i10Index}\n- **Open Access (top ${report.works.length} works):** ${report.openAccessRate}%`
      : `- **Établissement :** ${report.institution || "Non renseigné"}\n- **Travaux recensés :** ${report.worksCount}\n- **Citations totales :** ${report.citedByCount}\n- **Indice h :** ${report.hIndex} · **Indice i10 :** ${report.i10Index}\n- **Libre accès (top ${report.works.length} travaux) :** ${report.openAccessRate} %`,
    "",
    isEn
      ? "| Year | Citations | OA | Title | Venue | DOI |"
      : "| Année | Citations | OA | Titre | Revue | DOI |",
    "| :---: | ---: | :---: | :--- | :--- | :--- |",
  ];

  for (const w of report.works) {
    lines.push(
      `| ${w.year || "—"} | ${w.citedByCount} | ${w.isOpenAccess ? "OA" : "—"} | ${w.title.replace(/\|/g, "\\|")} | ${(w.venue || "—").replace(/\|/g, "\\|")} | ${w.doi || "—"} |`
    );
  }
  return lines.join("\n");
}
