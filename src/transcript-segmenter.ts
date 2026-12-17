import { readDocumentFileText } from "./browser-docx.ts";
import type { Locale } from "./i18n.ts";

export type TranscriptFormat =
  | "vtt"
  | "srt"
  | "plain-speakers"
  | "plain-paragraphs";

export type EntityCategory =
  | "person"
  | "org"
  | "location"
  | "email"
  | "phone"
  | "date";

export type EntitySource = "auto" | "custom";

export interface RawTurn {
  speaker: string;
  timestamp: string;
  text: string;
}

export interface CustomTermInput {
  term: string;
  category: EntityCategory;
}

export interface DetectedEntity {
  id: string;
  category: EntityCategory;
  originalValue: string;
  placeholder: string;
  source: EntitySource;
  enabled: boolean;
  occurrences: number;
  segmentIds: string[];
}

export interface HighlightedPiece {
  kind: "plain" | "masked" | "unmasked";
  text: string;
  originalText?: string;
  placeholder?: string;
  entityId?: string;
  category?: EntityCategory;
}

export interface SegmentedTurn {
  segmentId: string;
  index: number;
  rawSpeaker: string;
  speaker: string;
  timestamp: string;
  originalText: string;
  maskedText: string;
  pieces: HighlightedPiece[];
  maskedCount: number;
}

export interface SegmenterOptions {
  locale: Locale;
  interviewPrefix: string;
  mergeConsecutiveSameSpeaker?: boolean;
  enabledCategories?: ReadonlySet<EntityCategory>;
  disabledEntityIds?: ReadonlySet<string>;
  customTerms?: CustomTermInput[];
  speakerAliases?: Record<string, string>;
}

export interface SegmenterResult {
  format: TranscriptFormat;
  interviewPrefix: string;
  turns: SegmentedTurn[];
  speakers: string[];
  entities: DetectedEntity[];
  activeEntityCount: number;
  totalMaskedOccurrences: number;
  wordCount: number;
}

export const ALL_ENTITY_CATEGORIES: EntityCategory[] = [
  "person",
  "org",
  "location",
  "email",
  "phone",
  "date",
];

export const ENTITY_CATEGORY_META: Record<
  EntityCategory,
  {
    label: Record<Locale, string>;
    shortLabel: Record<Locale, string>;
    placeholderTag: Record<Locale, string>;
  }
> = {
  person: {
    label: { fr: "Personnes / noms propres", en: "People / proper names" },
    shortLabel: { fr: "Noms", en: "Names" },
    placeholderTag: { fr: "NOM", en: "NAME" },
  },
  org: {
    label: { fr: "Organisations / hôpitaux / écoles", en: "Organizations / hospitals / schools" },
    shortLabel: { fr: "Organisations", en: "Orgs" },
    placeholderTag: { fr: "ORG", en: "ORG" },
  },
  location: {
    label: { fr: "Lieux / adresses / codes postaux", en: "Places / addresses / postal codes" },
    shortLabel: { fr: "Lieux", en: "Places" },
    placeholderTag: { fr: "LIEU", en: "PLACE" },
  },
  email: {
    label: { fr: "Courriels", en: "Emails" },
    shortLabel: { fr: "Courriels", en: "Emails" },
    placeholderTag: { fr: "COURRIEL", en: "EMAIL" },
  },
  phone: {
    label: { fr: "Téléphones", en: "Phone numbers" },
    shortLabel: { fr: "Téléphones", en: "Phones" },
    placeholderTag: { fr: "TEL", en: "PHONE" },
  },
  date: {
    label: { fr: "Dates", en: "Dates" },
    shortLabel: { fr: "Dates", en: "Dates" },
    placeholderTag: { fr: "DATE", en: "DATE" },
  },
};

export async function readTranscriptFileText(file: File): Promise<string> {
  return readDocumentFileText(file);
}

export function sanitizeInterviewPrefix(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/\s+/g, "_")
    .replace(/[^A-Za-z0-9_-]/g, "")
    .toUpperCase();
  return cleaned.length > 0 ? cleaned.slice(0, 24) : "ENT01";
}

function normalizeTextInput(raw: string): string {
  return raw
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");
}

function normalizeTimestamp(rawTs: string): string {
  const cleaned = rawTs.trim().replace(",", ".");
  const match = cleaned.match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:\.\d+)?$/);
  if (!match) return cleaned;
  const hh = (match[1] ?? "00").padStart(2, "0");
  const mm = match[2].padStart(2, "0");
  const ss = match[3].padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

const VTT_CUE_ARROW_RE =
  /^\s*((?:\d{1,2}:)?\d{2}:\d{2}\.\d{3})\s*-->\s*((?:\d{1,2}:)?\d{2}:\d{2}\.\d{3})(?:\s+.*)?$/;
const SRT_CUE_ARROW_RE =
  /^\s*((?:\d{1,2}:)?\d{2}:\d{2},\d{3})\s*-->\s*((?:\d{1,2}:)?\d{2}:\d{2},\d{3})(?:\s+.*)?$/;

const SPEAKER_LINE_RE =
  /^(?:[\[(]\s*((?:\d{1,2}:)?\d{1,2}:\d{2})\s*[\])]\s*)?([A-Za-zÀ-ÖØ-öø-ÿ0-9][A-Za-zÀ-ÖØ-öø-ÿ0-9._\-\s'’]{0,34}?)\s*:\s+(.+)$/;

const SPEAKER_BLOCKLIST = new Set([
  "http",
  "https",
  "mailto",
  "note",
  "remarque",
  "attention",
  "exemple",
  "example",
  "date",
  "lieu",
  "location",
  "courriel",
  "email",
  "objet",
  "subject",
]);

function isPlausibleSpeakerLabel(label: string): boolean {
  const trimmed = label.trim();
  if (!trimmed || trimmed.length > 36) return false;
  const words = trimmed.split(/\s+/);
  if (words.length > 4) return false;
  if (SPEAKER_BLOCKLIST.has(trimmed.toLowerCase())) return false;
  if (/^\d{1,2}$/.test(trimmed)) return false;
  return true;
}

export function detectTranscriptFormat(raw: string): TranscriptFormat {
  const text = normalizeTextInput(raw);
  const lines = text.split("\n");

  const firstNonEmpty = lines.find((l) => l.trim().length > 0)?.trim() ?? "";
  if (/^WEBVTT\b/i.test(firstNonEmpty)) {
    return "vtt";
  }

  let vttArrows = 0;
  let srtArrows = 0;
  for (const line of lines) {
    if (VTT_CUE_ARROW_RE.test(line)) vttArrows++;
    else if (SRT_CUE_ARROW_RE.test(line)) srtArrows++;
  }
  if (vttArrows > 0 && vttArrows >= srtArrows) return "vtt";
  if (srtArrows > 0) return "srt";

  let nonEmpty = 0;
  let speakerMatches = 0;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    nonEmpty++;
    const m = trimmed.match(SPEAKER_LINE_RE);
    if (m && isPlausibleSpeakerLabel(m[2])) {
      speakerMatches++;
    }
  }

  if (speakerMatches >= 2 || (nonEmpty > 0 && speakerMatches / nonEmpty >= 0.35)) {
    return "plain-speakers";
  }
  return "plain-paragraphs";
}

function cleanCueMarkup(rawLine: string): { voiceSpeaker: string; text: string } {
  let voiceSpeaker = "";
  let text = rawLine.trim();

  const voiceMatch = text.match(/^<v(?:\.[^>\s]+)*\s+([^>]+)>/i);
  if (voiceMatch) {
    voiceSpeaker = voiceMatch[1].trim();
    text = text.slice(voiceMatch[0].length);
  }

  text = text
    .replace(/<\/v>/gi, "")
    .replace(/<\d{1,2}:\d{2}:\d{2}\.\d{3}>/g, "")
    .replace(/<\/?(?:b|i|u|c|lang|ruby|rt)(?:\.[^>\s]+)*[^>]*>/gi, "")
    .replace(/\s+/g, " ")
    .trim();

  return { voiceSpeaker, text };
}

function parseSubtitleTurns(
  text: string,
  format: "vtt" | "srt",
  mergeConsecutiveSameSpeaker: boolean
): RawTurn[] {
  const blocks = text.split(/\n{2,}/);
  const arrowRe = format === "vtt" ? VTT_CUE_ARROW_RE : SRT_CUE_ARROW_RE;
  const rawCues: RawTurn[] = [];

  for (const block of blocks) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length === 0) continue;

    // Skip WEBVTT header, NOTE, STYLE, REGION blocks
    if (
      /^WEBVTT\b/i.test(lines[0]) ||
      /^NOTE\b/i.test(lines[0]) ||
      /^STYLE\b/i.test(lines[0]) ||
      /^REGION\b/i.test(lines[0]) ||
      /^(?:Kind|Language)\s*:/i.test(lines[0])
    ) {
      continue;
    }

    const arrowIdx = lines.findIndex((l) => arrowRe.test(l));
    if (arrowIdx === -1) continue;

    const arrowMatch = lines[arrowIdx].match(arrowRe);
    if (!arrowMatch) continue;

    const startTs = normalizeTimestamp(arrowMatch[1]);
    const payloadLines = lines.slice(arrowIdx + 1);
    if (payloadLines.length === 0) continue;

    let detectedSpeaker = "";
    const cleanedParts: string[] = [];

    for (const pLine of payloadLines) {
      const { voiceSpeaker, text: cleaned } = cleanCueMarkup(pLine);
      if (voiceSpeaker && !detectedSpeaker) {
        detectedSpeaker = voiceSpeaker;
      }
      if (cleaned) {
        cleanedParts.push(cleaned);
      }
    }

    let joinedText = cleanedParts.join(" ").replace(/\s+/g, " ").trim();
    if (!joinedText) continue;

    if (!detectedSpeaker) {
      const spMatch = joinedText.match(SPEAKER_LINE_RE);
      if (spMatch && isPlausibleSpeakerLabel(spMatch[2])) {
        detectedSpeaker = spMatch[2].trim();
        joinedText = spMatch[3].trim();
      }
    }

    if (
      mergeConsecutiveSameSpeaker &&
      rawCues.length > 0 &&
      detectedSpeaker &&
      rawCues[rawCues.length - 1].speaker.toLowerCase() ===
        detectedSpeaker.toLowerCase()
    ) {
      rawCues[rawCues.length - 1].text = `${rawCues[rawCues.length - 1].text} ${joinedText}`;
    } else {
      rawCues.push({
        speaker: detectedSpeaker,
        timestamp: startTs,
        text: joinedText,
      });
    }
  }

  return rawCues;
}

function parsePlainSpeakerTurns(
  text: string,
  mergeConsecutiveSameSpeaker: boolean
): RawTurn[] {
  const lines = text.split("\n");
  const turns: RawTurn[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const m = trimmed.match(SPEAKER_LINE_RE);
    if (m && isPlausibleSpeakerLabel(m[2])) {
      const ts = m[1] ? normalizeTimestamp(m[1]) : "";
      const speaker = m[2].trim();
      const body = m[3].trim();

      if (
        mergeConsecutiveSameSpeaker &&
        turns.length > 0 &&
        !ts &&
        turns[turns.length - 1].speaker.toLowerCase() === speaker.toLowerCase()
      ) {
        turns[turns.length - 1].text = `${turns[turns.length - 1].text} ${body}`;
      } else {
        turns.push({ speaker, timestamp: ts, text: body });
      }
    } else if (turns.length > 0) {
      // Continuation line of current speaker turn
      turns[turns.length - 1].text = `${turns[turns.length - 1].text} ${trimmed}`;
    } else {
      // Leading unlabeled line before first speaker
      turns.push({ speaker: "", timestamp: "", text: trimmed });
    }
  }

  return turns;
}

function parseParagraphTurns(text: string): RawTurn[] {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.replace(/\n+/g, " ").replace(/\s+/g, " ").trim())
    .filter((b) => b.length > 0);

  if (blocks.length <= 1) {
    const lineBlocks = text
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lineBlocks.length > 1) {
      return lineBlocks.map((line) => extractInlineTimestamp(line));
    }
  }

  return blocks.map((b) => extractInlineTimestamp(b));
}

function extractInlineTimestamp(line: string): RawTurn {
  const tsMatch = line.match(
    /^[\[(]\s*((?:\d{1,2}:)?\d{1,2}:\d{2})\s*[\])]\s*(.+)$/
  );
  if (tsMatch) {
    return {
      speaker: "",
      timestamp: normalizeTimestamp(tsMatch[1]),
      text: tsMatch[2].trim(),
    };
  }
  return { speaker: "", timestamp: "", text: line };
}

export function parseTranscriptTurns(
  raw: string,
  options?: { mergeConsecutiveSameSpeaker?: boolean; defaultSpeaker?: string }
): { format: TranscriptFormat; turns: RawTurn[] } {
  const text = normalizeTextInput(raw).trim();
  if (!text) {
    return { format: "plain-paragraphs", turns: [] };
  }

  const merge = options?.mergeConsecutiveSameSpeaker ?? true;
  const fallbackSpeaker = options?.defaultSpeaker ?? "";
  const format = detectTranscriptFormat(text);

  let turns: RawTurn[];
  if (format === "vtt" || format === "srt") {
    turns = parseSubtitleTurns(text, format, merge);
  } else if (format === "plain-speakers") {
    turns = parsePlainSpeakerTurns(text, merge);
  } else {
    turns = parseParagraphTurns(text);
  }

  if (fallbackSpeaker) {
    turns = turns.map((t) => ({
      ...t,
      speaker: t.speaker || fallbackSpeaker,
    }));
  }

  return { format, turns };
}

// ---------- Local Direct-Identifier Detection Engine ----------

interface CandidateSpan {
  start: number;
  end: number;
  category: EntityCategory;
  rawText: string;
  source: EntitySource;
  priority: number;
}

const WORD_CHAR_RE = /[\p{L}\p{N}_]/u;

function isWordChar(ch: string | undefined): boolean {
  return Boolean(ch && WORD_CHAR_RE.test(ch));
}

function hasWordBoundary(text: string, start: number, end: number): boolean {
  const before = start > 0 ? text[start - 1] : undefined;
  const after = end < text.length ? text[end] : undefined;
  return !isWordChar(before) && !isWordChar(after);
}

function isAtSentenceStart(text: string, start: number): boolean {
  if (start === 0) return true;
  const prefix = text.slice(0, start);
  return /(?:^|[.!?…:\n—–])\s*[«"“‘'(\[]*\s*$/u.test(prefix);
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Common FR/EN words frequently capitalized at sentence start or in titles,
// plus research/software acronyms that are NOT personal names.
const PROPER_NAME_STOPWORDS = new Set([
  // French pronouns, determiners, discourse markers, prepositions
  "je", "tu", "il", "elle", "on", "nous", "vous", "ils", "elles",
  "le", "la", "les", "un", "une", "des", "du", "de", "au", "aux", "en",
  "ce", "cet", "cette", "ces", "ça", "cela", "celui", "celle", "ceux",
  "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses",
  "notre", "nos", "votre", "vos", "leur", "leurs",
  "mais", "ou", "et", "donc", "or", "ni", "car", "que", "qui", "quoi",
  "oui", "non", "ben", "bon", "alors", "ensuite", "puis", "parce",
  "quand", "comme", "dans", "pour", "avec", "sans", "chez", "sous", "sur",
  "après", "avant", "depuis", "pendant", "entre", "vers", "selon", "malgré",
  "bien", "très", "tout", "tous", "toute", "toutes", "aussi", "encore",
  "déjà", "toujours", "jamais", "rien", "personne", "quelque", "quelques",
  "chaque", "plusieurs", "certains", "certaines", "autre", "autres",
  "bonjour", "bonsoir", "salut", "merci", "exactement", "effectivement",
  "parfait", "super", "vraiment", "disons", "voilà", "voici", "bref",
  "cependant", "toutefois", "néanmoins", "finalement", "heureusement",
  "malheureusement", "honnêtement", "franchement", "justement", "surtout",
  "d'accord", "c'est", "j'ai", "l'équipe", "l'hôpital", "l'université",
  "l'école", "l'étude", "l'entretien", "qu'on", "qu'il", "qu'elle",
  "s'il", "n'est", "peut-être", "aujourd'hui", "hier", "demain",
  // French days/months
  "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche",
  "janvier", "février", "fevrier", "mars", "avril", "mai", "juin",
  "juillet", "août", "aout", "septembre", "octobre", "novembre", "décembre", "decembre",
  // English pronouns, determiners, discourse markers, prepositions
  "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them",
  "the", "a", "an", "this", "that", "these", "those", "there", "here",
  "my", "your", "his", "its", "our", "their",
  "and", "but", "or", "so", "for", "nor", "yet", "because", "since",
  "when", "where", "what", "which", "who", "whom", "whose", "why", "how",
  "yes", "no", "yeah", "yep", "nope", "well", "actually", "basically",
  "honestly", "right", "sure", "okay", "ok", "thanks", "thank", "hello", "hi",
  "after", "before", "during", "with", "without", "from", "into", "about",
  "over", "under", "between", "through", "against", "within", "across",
  "some", "many", "most", "every", "each", "several", "other", "another",
  "first", "second", "third", "then", "also", "even", "just", "still",
  "already", "never", "always", "usually", "often", "sometimes", "really",
  "however", "although", "though", "while", "whereas", "therefore", "moreover",
  "furthermore", "meanwhile", "finally", "eventually", "especially", "overall",
  "i'm", "i've", "i'd", "i'll", "it's", "that's", "there's", "we're", "they're",
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
  // Languages / nationalities / generic roles / common research terms
  "french", "english", "canadian", "quebecois", "québécois", "francophone", "anglophone",
  "interviewer", "intervieweur", "intervieweuse", "participant", "participante",
  "chercheur", "chercheuse", "researcher", "moderator", "modérateur", "modératrice",
  "animateur", "animatrice", "patient", "patiente", "clinicien", "clinicienne",
  "infirmier", "infirmière", "médecin", "docteur", "docteure", "doctor", "nurse",
  "professeur", "professeure", "professor", "étudiant", "étudiante", "student",
  // Acronyms & tools
  "ia", "ai", "llm", "qda", "cer", "irb", "reb", "csv", "pdf", "docx", "vtt", "srt",
  "ssh", "shs", "frq", "frqsc", "frqs", "frqnt", "irsc", "cihr", "crsh", "sshrc",
  "crsng", "nserc", "nih", "who", "oms", "apa", "covid", "spss", "jasp", "jamovi",
  "nvivo", "taguette", "zoom", "teams", "word", "excel", "whisper", "whisperx",
  "pollinea", "presidio", "docker", "github", "zotero", "osf",
]);

const KNOWN_CITIES_AND_REGIONS = [
  "Montréal", "Montreal", "Québec", "Quebec", "Sherbrooke", "Laval", "Longueuil",
  "Gatineau", "Trois-Rivières", "Saguenay", "Lévis", "Rimouski", "Chicoutimi",
  "Saint-Hyacinthe", "Saint-Jérôme", "Drummondville", "Granby", "Brossard",
  "Ottawa", "Toronto", "Vancouver", "Calgary", "Edmonton", "Winnipeg", "Halifax",
  "Moncton", "Fredericton", "Kingston", "London", "Hamilton", "Waterloo",
  "Paris", "Lyon", "Marseille", "Toulouse", "Bordeaux", "Lille", "Nantes",
  "Strasbourg", "Montpellier", "Rennes", "Grenoble", "Nice", "Rouen", "Tours",
  "Bruxelles", "Brussels", "Liège", "Louvain-la-Neuve", "Namur", "Charleroi",
  "Genève", "Geneva", "Lausanne", "Neuchâtel", "Fribourg", "Zurich",
  "Dakar", "Abidjan", "Yaoundé", "Douala", "Rabat", "Casablanca", "Tunis", "Alger",
  "New York", "Boston", "Chicago", "Seattle", "San Francisco",
];

const KNOWN_CITIES_RE = new RegExp(
  `(${KNOWN_CITIES_AND_REGIONS.map(escapeRegex).join("|")})`,
  "gu"
);

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

const PHONE_RE =
  /(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]\d{3}[-.\s]\d{4}|(?:\+33|\+32|\+41|00(?:33|32|41))[\s.-]?(?:\(0\)[\s.-]?)?\d(?:[\s.-]?\d{2}){4}|0[1-9](?:[\s.-]\d{2}){4}/g;

const CANADIAN_POSTAL_RE =
  /\b[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][\s-]?\d[ABCEGHJ-NPRSTV-Z]\d\b/gi;

const FR_POSTAL_CITY_RE =
  /\b(?:(?:code\s+postal|C\.?P\.?)\s*:?\s*\d{5}|\d{5}\s+[A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'-]+(?:[-\s][A-ZÀ-ÖØ-Þ][a-zà-öø-ÿ'-]+)?)/gu;

const STREET_ADDRESS_RE =
  /\b\d{1,5}(?:,\s*|\s+)(?:rue|avenue|av\.|boulevard|boul\.|chemin|ch\.|allée|place|impasse|route|rang|côte)\s+(?:de\s+la\s+|de\s+l'|du\s+|des\s+|d'|de\s+|Saint-|Sainte-|St\.?\s+)?[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'-]+(?:[\s-](?:de\s+la\s+|de\s+l'|du\s+|des\s+|d'|de\s+)?[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'-]+){0,3}/gu;

const EN_STREET_ADDRESS_RE =
  /\b\d{1,5}\s+(?:[NSEW]\.?\s+)?[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'-]+(?:\s+[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'-]+){0,2}\s+(?:Street|St\.|Avenue|Ave\.|Boulevard|Blvd\.|Road|Rd\.|Drive|Dr\.|Lane|Ln\.|Way|Court|Ct\.|Crescent|Cres\.|Parkway|Pkwy\.)/gu;

const DATE_RE = new RegExp(
  [
    // ISO YYYY-MM-DD or YYYY/MM/DD
    "\\b(?:19|20)\\d{2}[-/](?:0?[1-9]|1[0-2])[-/](?:0?[1-9]|[12]\\d|3[01])\\b",
    // DD/MM/YYYY or MM/DD/YYYY
    "\\b(?:0?[1-9]|[12]\\d|3[01])[-/](?:0?[1-9]|1[0-2])[-/](?:19|20)\\d{2}\\b",
    // French textual date: 14 mars 2025, 1er avril, mars 2025
    "\\b(?:[12]?\\d|3[01])(?:er)?\\s+(?:janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)(?:\\s+(?:19|20)\\d{2})?\\b",
    "\\b(?:janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)\\s+(?:19|20)\\d{2}\\b",
    // English textual date: March 14, 2025 / 14 March 2025 / March 2025
    "\\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\\s+(?:[12]?\\d|3[01])(?:st|nd|rd|th)?(?:,?\\s+(?:19|20)\\d{2})?\\b",
    "\\b(?:[12]?\\d|3[01])(?:st|nd|rd|th)?\\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)(?:\\s+(?:19|20)\\d{2})?\\b",
    "\\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\\s+(?:19|20)\\d{2}\\b",
  ].join("|"),
  "giu"
);

const CAP_WORD = "[A-ZÀ-ÖØ-Þ][A-Za-zÀ-ÖØ-öø-ÿ'’-]+";
const FR_CONN = "(?:de\\s+la\\s+|de\\s+l['’]|du\\s+|des\\s+|d['’]|de\\s+|pour\\s+)?";

const ORG_PATTERNS: RegExp[] = [
  // Healthcare & university acronyms with optional capitalized suffix
  new RegExp(
    `(?:CHU|CHUM|CHUS|CHUQ|CIUSSS|CISSS|CLSC|CUSM|MUHC|INSERM|CNRS|UQAM|UQTR|UQAR|UQAC|UQAT|UQO|INRS|HEC|Polytechnique)(?:\\s+${FR_CONN}${CAP_WORD}){0,4}`,
    "gu"
  ),
  // French institutional prefixes + capitalized name
  new RegExp(
    `(?:Hôpital|Hopital|Clinique|Centre\\s+hospitalier|Institut|Université|Universite|Collège|College|Cégep|Cegep|École|Ecole|Lycée|Lycee|Commission\\s+scolaire|Centre\\s+de\\s+services\\s+scolaires|Faculté|Laboratoire|Fondation|Ministère|Ordre\\s+des)(?:\\s+(?:secondaire|primaire|médicale|universitaire|général|générale|régional|régionale))?(?:\\s+${FR_CONN}${CAP_WORD}){1,4}`,
    "gu"
  ),
  // English "University of X", "Hospital for X", "Institute of X"
  new RegExp(
    `(?:University|College|Institute|Hospital|School|Department|Faculty|Ministry|Center|Centre|Foundation|Association)\\s+(?:of|for)\\s+(?:the\\s+)?${CAP_WORD}(?:\\s+(?:of\\s+|and\\s+)?${CAP_WORD}){0,3}`,
    "gu"
  ),
  // English "<Proper Name> Hospital / University / School / Clinic / Medical Center"
  new RegExp(
    `(?:St\\.?\\s+|Saint\\s+)?${CAP_WORD}(?:\\s+${CAP_WORD}){0,3}\\s+(?:Hospital|Medical\\s+Center|Medical\\s+Centre|Health\\s+Centre|Health\\s+Center|Clinic|University|College|High\\s+School|Elementary\\s+School|Secondary\\s+School|School|Academy|Institute|Foundation)`,
    "gu"
  ),
];

const HONORIFIC_NAME_RE = new RegExp(
  `(?:Dr\\.?|Dre\\.?|M\\.|Mme\\.?|Mlle\\.?|Mr\\.?|Mrs\\.?|Ms\\.?|Prof\\.?|Pr\\.?)\\s+(${CAP_WORD}(?:\\s+${CAP_WORD})?)`,
  "gu"
);

const MULTI_WORD_NAME_RE = new RegExp(
  `(${CAP_WORD})\\s+(${CAP_WORD})`,
  "gu"
);

const SINGLE_CAP_WORD_RE = new RegExp(`(${CAP_WORD})`, "gu");

function isAllCapsAcronym(word: string): boolean {
  const letters = word.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "");
  return letters.length >= 2 && letters === letters.toUpperCase();
}

function looksLikeProperNamePart(word: string): boolean {
  if (word.length < 2) return false;
  if (isAllCapsAcronym(word)) return false;
  if (PROPER_NAME_STOPWORDS.has(word.toLowerCase())) return false;
  // Exclude hyphenated tokens where first segment is a stopword like "Peut-être"
  const lower = word.toLowerCase();
  if (lower.startsWith("l'") || lower.startsWith("d'") || lower.startsWith("c'") || lower.startsWith("j'") || lower.startsWith("qu'") || lower.startsWith("s'") || lower.startsWith("n'")) {
    return false;
  }
  return true;
}

export function parseCustomTermsList(
  raw: string,
  defaultCategory: EntityCategory = "person"
): CustomTermInput[] {
  const lines = normalizeTextInput(raw)
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);

  const seen = new Set<string>();
  const result: CustomTermInput[] = [];

  for (const entry of lines) {
    let category: EntityCategory = defaultCategory;
    let term = entry;

    const prefixMatch = entry.match(
      /^(nom|name|person|personne|org|organisation|organization|lieu|place|location|courriel|email|tel|phone|date)\s*:\s*(.+)$/i
    );
    if (prefixMatch) {
      const tag = prefixMatch[1].toLowerCase();
      term = prefixMatch[2].trim();
      if (tag === "org" || tag === "organisation" || tag === "organization") {
        category = "org";
      } else if (tag === "lieu" || tag === "place" || tag === "location") {
        category = "location";
      } else if (tag === "courriel" || tag === "email") {
        category = "email";
      } else if (tag === "tel" || tag === "phone") {
        category = "phone";
      } else if (tag === "date") {
        category = "date";
      } else {
        category = "person";
      }
    }

    if (term.length < 2) continue;
    const key = `${category}::${term.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ term, category });
  }

  return result;
}

function collectCandidateSpans(
  text: string,
  customTerms: CustomTermInput[]
): CandidateSpan[] {
  const spans: CandidateSpan[] = [];

  const pushRegexMatches = (
    re: RegExp,
    category: EntityCategory,
    priority: number,
    source: EntitySource = "auto",
    filter?: (match: RegExpExecArray) => boolean
  ) => {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      const rawText = m[0];
      const start = m.index;
      const end = start + rawText.length;
      if (!rawText.trim()) continue;
      if (!hasWordBoundary(text, start, end)) continue;
      if (filter && !filter(m)) continue;
      spans.push({ start, end, category, rawText, source, priority });
    }
  };

  // 1. Custom terms (highest priority)
  for (const item of customTerms) {
    const customRe = new RegExp(escapeRegex(item.term), "giu");
    pushRegexMatches(customRe, item.category, 100, "custom");
  }

  // 2. Emails
  pushRegexMatches(EMAIL_RE, "email", 90);

  // 3. Phone numbers
  pushRegexMatches(PHONE_RE, "phone", 85);

  // 4. Institutions / hospitals / schools / universities
  for (const orgRe of ORG_PATTERNS) {
    pushRegexMatches(orgRe, "org", 80, "auto", (m) => {
      // Avoid matching if the very first word is a lowercase-only generic word
      const trimmed = m[0].trim();
      return trimmed.length >= 3;
    });
  }

  // 5. Dates
  pushRegexMatches(DATE_RE, "date", 75);

  // 6. Postal codes, street addresses, known cities
  pushRegexMatches(CANADIAN_POSTAL_RE, "location", 72);
  pushRegexMatches(FR_POSTAL_CITY_RE, "location", 71);
  pushRegexMatches(STREET_ADDRESS_RE, "location", 73);
  pushRegexMatches(EN_STREET_ADDRESS_RE, "location", 73);
  pushRegexMatches(KNOWN_CITIES_RE, "location", 68);

  // 7. Honorific + Proper Name (even at sentence start)
  pushRegexMatches(HONORIFIC_NAME_RE, "person", 65, "auto", (m) => {
    const namePart = m[1]?.trim() ?? "";
    const words = namePart.split(/\s+/);
    return words.every(looksLikeProperNamePart);
  });

  // 8. Multi-word capitalized proper names (e.g. Sophie Lavoie, Jean-François Bouchard)
  pushRegexMatches(MULTI_WORD_NAME_RE, "person", 55, "auto", (m) => {
    const w1 = m[1];
    const w2 = m[2];
    if (!looksLikeProperNamePart(w1) || !looksLikeProperNamePart(w2)) {
      return false;
    }
    return true;
  });

  // 9. Single capitalized proper name NOT at sentence start (e.g. "avec Karim", "told Elena")
  pushRegexMatches(SINGLE_CAP_WORD_RE, "person", 45, "auto", (m) => {
    const w = m[1];
    if (isAtSentenceStart(text, m.index)) return false;
    if (!looksLikeProperNamePart(w)) return false;
    // Require at least 3 chars for single-word mid-sentence proper names
    if (w.length < 3) return false;
    return true;
  });

  return resolveOverlappingSpans(spans);
}

function resolveOverlappingSpans(spans: CandidateSpan[]): CandidateSpan[] {
  if (spans.length <= 1) return spans;

  // Sort by highest priority, then longest span, then earliest start
  const sorted = [...spans].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const accepted: CandidateSpan[] = [];
  for (const candidate of sorted) {
    const overlaps = accepted.some(
      (existing) => candidate.start < existing.end && candidate.end > existing.start
    );
    if (!overlaps) {
      accepted.push(candidate);
    }
  }

  return accepted.sort((a, b) => a.start - b.start);
}

function normalizeEntityKey(category: EntityCategory, rawText: string): string {
  const normalized = rawText.trim().replace(/\s+/g, " ").toLowerCase();
  return `${category}::${normalized}`;
}

export function analyzeAndSegmentTranscript(
  raw: string,
  options: SegmenterOptions
): SegmenterResult {
  const {
    locale,
    interviewPrefix,
    mergeConsecutiveSameSpeaker = true,
    enabledCategories = new Set(ALL_ENTITY_CATEGORIES),
    disabledEntityIds = new Set<string>(),
    customTerms = [],
    speakerAliases = {},
  } = options;

  const cleanPrefix = sanitizeInterviewPrefix(interviewPrefix);
  const { format, turns: rawTurns } = parseTranscriptTurns(raw, {
    mergeConsecutiveSameSpeaker,
  });

  // First pass: collect spans across all turns to build deterministic entity catalog
  const turnSpansList: CandidateSpan[][] = rawTurns.map((t) =>
    collectCandidateSpans(t.text, customTerms).filter((span) =>
      enabledCategories.has(span.category)
    )
  );

  const entityMap = new Map<
    string,
    {
      id: string;
      category: EntityCategory;
      originalValue: string;
      source: EntitySource;
      occurrences: number;
      segmentIds: Set<string>;
    }
  >();

  rawTurns.forEach((_, idx) => {
    const segmentId = `${cleanPrefix}_T${String(idx + 1).padStart(3, "0")}`;
    const spans = turnSpansList[idx];
    for (const span of spans) {
      const key = normalizeEntityKey(span.category, span.rawText);
      const existing = entityMap.get(key);
      if (existing) {
        existing.occurrences += 1;
        existing.segmentIds.add(segmentId);
        if (span.source === "custom") {
          existing.source = "custom";
        }
      } else {
        entityMap.set(key, {
          id: key,
          category: span.category,
          originalValue: span.rawText.trim(),
          source: span.source,
          occurrences: 1,
          segmentIds: new Set([segmentId]),
        });
      }
    }
  });

  // Assign deterministic sequential placeholders per category
  const categoryCounters: Record<EntityCategory, number> = {
    person: 0,
    org: 0,
    location: 0,
    email: 0,
    phone: 0,
    date: 0,
  };

  const entities: DetectedEntity[] = [];
  const entityById = new Map<string, DetectedEntity>();

  for (const item of entityMap.values()) {
    categoryCounters[item.category] += 1;
    const tag = ENTITY_CATEGORY_META[item.category].placeholderTag[locale];
    const placeholder = `[${tag}_${String(categoryCounters[item.category]).padStart(2, "0")}]`;
    const enabled = !disabledEntityIds.has(item.id);
    const entity: DetectedEntity = {
      id: item.id,
      category: item.category,
      originalValue: item.originalValue,
      placeholder,
      source: item.source,
      enabled,
      occurrences: item.occurrences,
      segmentIds: Array.from(item.segmentIds),
    };
    entities.push(entity);
    entityById.set(entity.id, entity);
  }

  // Second pass: build masked text and highlighted pieces per turn
  const uniqueSpeakers: string[] = [];
  const seenSpeakers = new Set<string>();
  let totalMaskedOccurrences = 0;
  let wordCount = 0;

  const turns: SegmentedTurn[] = rawTurns.map((rawTurn, idx) => {
    const segmentId = `${cleanPrefix}_T${String(idx + 1).padStart(3, "0")}`;
    const rawSpeaker = rawTurn.speaker;
    if (rawSpeaker && !seenSpeakers.has(rawSpeaker)) {
      seenSpeakers.add(rawSpeaker);
      uniqueSpeakers.push(rawSpeaker);
    }
    const mappedSpeaker =
      rawSpeaker && speakerAliases[rawSpeaker]?.trim()
        ? speakerAliases[rawSpeaker].trim()
        : rawSpeaker;

    const words = rawTurn.text.trim().split(/\s+/).filter(Boolean);
    wordCount += words.length;

    const spans = turnSpansList[idx];
    const pieces: HighlightedPiece[] = [];
    let maskedText = "";
    let cursor = 0;
    let maskedCount = 0;

    for (const span of spans) {
      if (span.start > cursor) {
        const plain = rawTurn.text.slice(cursor, span.start);
        pieces.push({ kind: "plain", text: plain });
        maskedText += plain;
      }

      const key = normalizeEntityKey(span.category, span.rawText);
      const entity = entityById.get(key);
      if (entity && entity.enabled) {
        pieces.push({
          kind: "masked",
          text: entity.placeholder,
          originalText: span.rawText,
          placeholder: entity.placeholder,
          entityId: entity.id,
          category: entity.category,
        });
        maskedText += entity.placeholder;
        maskedCount += 1;
        totalMaskedOccurrences += 1;
      } else if (entity) {
        pieces.push({
          kind: "unmasked",
          text: span.rawText,
          originalText: span.rawText,
          placeholder: entity.placeholder,
          entityId: entity.id,
          category: entity.category,
        });
        maskedText += span.rawText;
      } else {
        pieces.push({ kind: "plain", text: span.rawText });
        maskedText += span.rawText;
      }

      cursor = span.end;
    }

    if (cursor < rawTurn.text.length) {
      const tail = rawTurn.text.slice(cursor);
      pieces.push({ kind: "plain", text: tail });
      maskedText += tail;
    }

    return {
      segmentId,
      index: idx + 1,
      rawSpeaker,
      speaker: mappedSpeaker,
      timestamp: rawTurn.timestamp,
      originalText: rawTurn.text,
      maskedText,
      pieces,
      maskedCount,
    };
  });

  const activeEntityCount = entities.filter((e) => e.enabled).length;

  return {
    format,
    interviewPrefix: cleanPrefix,
    turns,
    speakers: uniqueSpeakers,
    entities,
    activeEntityCount,
    totalMaskedOccurrences,
    wordCount,
  };
}

// ---------- Export Builders (100% Client-Side) ----------

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Generates a D130-compatible tabular CSV: segment_id,speaker,timestamp,text
 */
export function buildD130Csv(result: SegmenterResult): string {
  const header = "segment_id,speaker,timestamp,text";
  const rows = result.turns.map((turn) =>
    [
      csvEscape(turn.segmentId),
      csvEscape(turn.speaker),
      csvEscape(turn.timestamp),
      csvEscape(turn.maskedText),
    ].join(",")
  );
  return "\uFEFF" + [header, ...rows].join("\n");
}

export function buildMaskedMarkdown(
  result: SegmenterResult,
  locale: Locale,
  includeTimestamps = true
): string {
  const isEn = locale === "en";
  const today = new Date().toISOString().slice(0, 10);
  const lines: string[] = [
    isEn
      ? `# Pseudonymized Transcript — ${result.interviewPrefix}`
      : `# Verbatim pseudonymisé — ${result.interviewPrefix}`,
    "",
    isEn
      ? `- **Interview ID:** \`${result.interviewPrefix}\``
      : `- **Identifiant d'entretien :** \`${result.interviewPrefix}\``,
    isEn
      ? `- **Generated locally:** ${today} (Pollinea Academy OT07 · 100% offline browser)`
      : `- **Généré en local :** ${today} (Pollinea Académie OT07 · 100 % hors ligne dans le navigateur)`,
    isEn
      ? `- **Segmented turns:** ${result.turns.length} (${result.turns[0]?.segmentId ?? "—"} → ${result.turns[result.turns.length - 1]?.segmentId ?? "—"})`
      : `- **Tours segmentés :** ${result.turns.length} (${result.turns[0]?.segmentId ?? "—"} → ${result.turns[result.turns.length - 1]?.segmentId ?? "—"})`,
    isEn
      ? `- **Masked identifiers:** ${result.activeEntityCount} unique entities (${result.totalMaskedOccurrences} occurrences)`
      : `- **Identifiants masqués :** ${result.activeEntityCount} entités uniques (${result.totalMaskedOccurrences} occurrences)`,
    "",
    "---",
    "",
  ];

  for (const turn of result.turns) {
    const speakerLabel = turn.speaker || (isEn ? "Speaker" : "Intervenant");
    const tsPart =
      includeTimestamps && turn.timestamp ? ` · \`${turn.timestamp}\`` : "";
    lines.push(`### ${turn.segmentId} — ${speakerLabel}${tsPart}`);
    lines.push("");
    lines.push(turn.maskedText);
    lines.push("");
  }

  return lines.join("\n");
}

export function buildMaskedPlainText(
  result: SegmenterResult,
  includeTimestamps = true
): string {
  return result.turns
    .map((turn) => {
      const ts = includeTimestamps && turn.timestamp ? ` [${turn.timestamp}]` : "";
      const sp = turn.speaker ? ` ${turn.speaker}:` : "";
      return `[${turn.segmentId}]${ts}${sp} ${turn.maskedText}`;
    })
    .join("\n\n");
}

/**
 * Generates the strictly local correspondence key (.csv) for active masked entities.
 */
export function buildCorrespondenceCsv(result: SegmenterResult): string {
  const active = result.entities.filter((e) => e.enabled);
  const header =
    "placeholder,category,original_value,occurrences,segment_ids,detection_source";
  const rows = active.map((entity) =>
    [
      csvEscape(entity.placeholder),
      csvEscape(entity.category),
      csvEscape(entity.originalValue),
      String(entity.occurrences),
      csvEscape(entity.segmentIds.join(";")),
      csvEscape(entity.source),
    ].join(",")
  );
  return "\uFEFF" + [header, ...rows].join("\n");
}

/**
 * Generates the strictly local correspondence key (.json) with an explicit security warning.
 */
export function buildCorrespondenceJson(
  result: SegmenterResult,
  locale: Locale
): string {
  const isEn = locale === "en";
  const active = result.entities.filter((e) => e.enabled);
  const payload = {
    security_warning: isEn
      ? "STRICTLY CONFIDENTIAL — Local re-identification key. Store offline (encrypted vault or approved institutional drive), strictly separate from the pseudonymized transcript. Never upload to cloud AI or share with coders."
      : "STRICTEMENT CONFIDENTIEL — Clé locale de ré-identification. Conserver hors ligne (coffre chiffré ou disque institutionnel sécurisé), séparément du verbatim pseudonymisé. Ne jamais téléverser dans un outil infonuagique ni partager avec les codeurs.",
    tool: "Pollinea Academie OT07 (100% browser client-side)",
    interview_prefix: result.interviewPrefix,
    generated_at: new Date().toISOString(),
    total_turns: result.turns.length,
    entry_count: active.length,
    entries: active.map((entity) => ({
      placeholder: entity.placeholder,
      category: entity.category,
      original_value: entity.originalValue,
      occurrences: entity.occurrences,
      segment_ids: entity.segmentIds,
      detection_source: entity.source,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

// ---------- Built-in Realistic Bilingual Demo ----------

export const DEMO_TRANSCRIPT_SCENARIO: Record<
  Locale,
  { prefix: string; customTerms: string; text: string }
> = {
  fr: {
    prefix: "ENT01",
    customTerms: "lieu:Côte-des-Neiges\nnom:Nadia",
    text: `WEBVTT
Kind: captions
Language: fr

00:00:04.200 --> 00:00:11.500
<v Chercheuse>Bonjour et merci de prendre ce temps aujourd'hui. Pouvez-vous me situer brièvement votre parcours clinique avant l'implantation du nouveau protocole ?

00:00:12.100 --> 00:00:21.800
<v Participante>Oui, bien sûr. Je travaille depuis six ans comme infirmière clinicienne au CHU Sainte-Justine à Montréal,

00:00:21.900 --> 00:00:31.400
<v Participante>après avoir terminé ma maîtrise à l'Université de Montréal. Mon bureau est situé au 3175 chemin de la Côte-Sainte-Catherine, code postal H3T 1C5, tout près de Côte-des-Neiges.

00:00:32.000 --> 00:00:39.200
<v Chercheuse>Et qui coordonnait la transition dans votre unité au printemps dernier ?

00:00:39.800 --> 00:00:52.600
<v Participante>La réunion de lancement a eu lieu le 14 mars 2025 avec Dr. Martin Gagnon et ma collègue Sophie Lavoie. On a aussi consulté Nadia pour l'horaire des équipes de soir.

00:00:53.400 --> 00:01:03.900
<v Participante>Pour le suivi documentaire du 2025-04-02, Sophie Lavoie m'a demandé d'écrire à sophie.lavoie@umontreal.ca ou d'appeler le poste du secrétariat au 514-555-0192.

00:01:04.500 --> 00:01:13.200
<v Chercheuse>Merci pour ces précisions. Comment les patientes et les familles ont-elles réagi aux premiers ateliers ?

00:01:14.000 --> 00:01:26.800
<v Participante>Très positivement dans l'ensemble, même si Karim Benali du CLSC de Rosemont soulignait qu'il fallait alléger le formulaire d'accueil avant la rencontre de juin 2025.`,
  },
  en: {
    prefix: "ENT01",
    customTerms: "place:Alta Vista\nname:Priya",
    text: `WEBVTT
Kind: captions
Language: en

00:00:04.200 --> 00:00:11.500
<v Interviewer>Thank you for taking the time today. Could you briefly describe your clinical role before the new coordination protocol rolled out?

00:00:12.100 --> 00:00:21.800
<v Participant>Of course. I have worked for six years as a clinical nurse specialist at Ottawa General Hospital in Ottawa,

00:00:21.900 --> 00:00:31.400
<v Participant>after completing my graduate degree at the University of Ottawa. Our unit is located at 501 Smyth Road, K1H 8L6, right near Alta Vista.

00:00:32.000 --> 00:00:39.200
<v Interviewer>Who coordinated the rollout across your team last spring?

00:00:39.800 --> 00:00:52.600
<v Participant>The kickoff meeting happened on March 14, 2025 with Dr. Elena Rostova and my colleague Claire Morrison. We also checked in with Priya about evening shift coverage.

00:00:53.400 --> 00:01:03.900
<v Participant>For the follow-up audit on 2025-04-02, Claire Morrison asked me to email claire.morrison@uottawa.ca or call the unit desk at (613) 555-0148.

00:01:04.500 --> 00:01:13.200
<v Interviewer>Thanks for sharing that context. How did families respond during the first pilot workshops?

00:01:14.000 --> 00:01:26.800
<v Participant>Very positively overall, though David Chen from Riverside Health Centre noted that we should shorten the intake form before the June 2025 review.`,
  },
};
