import type { Locale } from "./i18n.ts";

export type DmpPresetId = "qualitative" | "quantitative" | "mixed";

export type FunderContext =
  | "tri-agency"
  | "frq"
  | "thesis"
  | "institutional"
  | "other";

export type AccessLevel = "open" | "controlled" | "metadata-only";

export type PreregistrationPlatform =
  | "osf-registries"
  | "aspredicted"
  | "institutional-registry"
  | "none";

export type DataRepositoryId =
  | "borealis"
  | "frdr"
  | "zenodo"
  | "institutional-repo"
  | "no-deposit";

export type LicenseId = "cc-by-4" | "cc0" | "restricted-agreement" | "mit-code";

export type RetentionPeriodId = "5-years" | "7-years" | "10-years" | "permanent";

export type EmbargoPeriodId = "none" | "12-months" | "24-months" | "on-publication";

export interface DmpProjectMeta {
  title: string;
  principalInvestigator: string;
  institution: string;
  funder: FunderContext;
  version: string;
  date: string;
  orcidOrContact: string;
}

export interface DmpConfig {
  schemaVersion: 1;
  preset: DmpPresetId;
  meta: DmpProjectMeta;
  // 1. Collecte des données
  dataTypes: string[];
  openFormats: string[];
  namingConvention: string;
  estimatedVolume: string;
  collectionNotes: string;
  // 2. Documentation & métadonnées
  documentationItems: string[];
  metadataStandard: string;
  documentationNotes: string;
  // 3. Stockage & sauvegarde
  storageControls: string[];
  backupStrategy: string;
  storageNotes: string;
  // 4. Conservation & préservation long terme
  retentionPeriod: RetentionPeriodId;
  preservationMeasures: string[];
  preservationNotes: string;
  // 5. Partage & réutilisation
  accessLevel: AccessLevel;
  preregistrationPlatform: PreregistrationPlatform;
  dataRepository: DataRepositoryId;
  license: LicenseId;
  embargoPeriod: EmbargoPeriodId;
  sharingNotes: string;
  // 6. Responsabilités & ressources
  responsibilityItems: string[];
  resourceItems: string[];
  responsibilityNotes: string;
  // 7. Éthique & conformité légale
  ethicsItems: string[];
  ethicsNotes: string;
}

export interface DmpOption {
  id: string;
  label: Record<Locale, string>;
  sentence: Record<Locale, string>;
}

export interface DmpSectionSummary {
  number: number;
  id:
    | "collection"
    | "documentation"
    | "storage"
    | "preservation"
    | "sharing"
    | "responsibilities"
    | "ethics";
  title: Record<Locale, string>;
  complete: boolean;
  selectedCount: number;
}

export const FUNDER_OPTIONS: Array<{
  id: FunderContext;
  label: Record<Locale, string>;
}> = [
  {
    id: "tri-agency",
    label: {
      fr: "Trois organismes fédéraux (CRSH / IRSC / CRSNG) & Alliance",
      en: "Tri-Agency (SSHRC / CIHR / NSERC) & Digital Research Alliance",
    },
  },
  {
    id: "frq",
    label: {
      fr: "Fonds de recherche du Québec (FRQ)",
      en: "Fonds de recherche du Québec (FRQ)",
    },
  },
  {
    id: "thesis",
    label: {
      fr: "Mémoire de maîtrise / Thèse de doctorat",
      en: "Master's thesis / Doctoral dissertation",
    },
  },
  {
    id: "institutional",
    label: {
      fr: "Projet institutionnel / Comité d'éthique (CER / REB)",
      en: "Institutional project / Ethics board (REB / IRB)",
    },
  },
  {
    id: "other",
    label: {
      fr: "Autre financement ou projet autonome",
      en: "Other funding or independent project",
    },
  },
];

// 1. Collecte des données
export const DATA_TYPE_OPTIONS: DmpOption[] = [
  {
    id: "interviews-audio",
    label: {
      fr: "Entretiens audio et transcriptions textuelles",
      en: "Audio interviews and text transcripts",
    },
    sentence: {
      fr: "enregistrements audio d'entretiens semi-dirigés et transcriptions textuelles pseudonymisées",
      en: "semi-structured interview audio recordings and pseudonymized text transcripts",
    },
  },
  {
    id: "survey-tabular",
    label: {
      fr: "Données d'enquête / questionnaires tabulaires",
      en: "Survey / tabular questionnaire datasets",
    },
    sentence: {
      fr: "données tabulaires issues de questionnaires structurés",
      en: "tabular datasets collected via structured questionnaires",
    },
  },
  {
    id: "secondary-data",
    label: {
      fr: "Données secondaires ou publiques documentées",
      en: "Documented secondary or public datasets",
    },
    sentence: {
      fr: "jeux de données secondaires ou ouverts documentés par leur source d'origine",
      en: "secondary or open datasets documented with full provenance",
    },
  },
  {
    id: "field-notes",
    label: {
      fr: "Notes de terrain, journaux réflexifs et corpus documentaires",
      en: "Field notes, reflexive logs, and documentary corpora",
    },
    sentence: {
      fr: "notes de terrain, mémos analytiques et corpus documentaires",
      en: "field notes, analytical memos, and documentary corpora",
    },
  },
  {
    id: "analysis-code",
    label: {
      fr: "Scripts d'analyse reproductibles (R / Python / Quarto)",
      en: "Reproducible analysis scripts (R / Python / Quarto)",
    },
    sentence: {
      fr: "scripts de nettoyage, d'analyse et de reproduction (R, Python ou Quarto)",
      en: "data cleaning, statistical analysis, and reproducibility scripts (R, Python, or Quarto)",
    },
  },
  {
    id: "instruments",
    label: {
      fr: "Guides d'entretien, grilles de codage et questionnaires",
      en: "Interview guides, coding frames, and survey instruments",
    },
    sentence: {
      fr: "instruments de collecte (guides d'entretien, grilles d'observation et questionnaires)",
      en: "research instruments (interview guides, observation grids, and questionnaires)",
    },
  },
];

export const OPEN_FORMAT_OPTIONS: DmpOption[] = [
  {
    id: "csv-tsv",
    label: { fr: "CSV / TSV (UTF-8)", en: "CSV / TSV (UTF-8)" },
    sentence: {
      fr: "CSV/TSV encodé en UTF-8 pour les données tabulaires",
      en: "UTF-8 encoded CSV/TSV for tabular datasets",
    },
  },
  {
    id: "txt-md",
    label: { fr: "TXT / Markdown (.md)", en: "TXT / Markdown (.md)" },
    sentence: {
      fr: "texte brut (.txt) et Markdown (.md) pour les transcriptions et la documentation",
      en: "plain text (.txt) and Markdown (.md) for transcripts and documentation",
    },
  },
  {
    id: "pdfa",
    label: { fr: "PDF/A (archivage)", en: "PDF/A (archival)" },
    sentence: {
      fr: "PDF/A pour les documents finaux, guides et formulaires vierges",
      en: "PDF/A for final documents, guides, and blank forms",
    },
  },
  {
    id: "wav-flac",
    label: { fr: "WAV / FLAC (audio non compressé)", en: "WAV / FLAC (lossless audio)" },
    sentence: {
      fr: "WAV ou FLAC sans perte pour les enregistrements audio de conservation",
      en: "lossless WAV or FLAC for archival audio recordings",
    },
  },
  {
    id: "qdpx",
    label: { fr: "REFI-QDA (.qdpx)", en: "REFI-QDA (.qdpx)" },
    sentence: {
      fr: "REFI-QDA (.qdpx) pour l'échange ouvert de projets de codage qualitatif",
      en: "REFI-QDA (.qdpx) for open interchange of qualitative coding projects",
    },
  },
  {
    id: "json-scripts",
    label: { fr: "JSON & scripts texte (.R / .py)", en: "JSON & plain-text scripts (.R / .py)" },
    sentence: {
      fr: "JSON et scripts texte ouvert (.R, .py, .qmd) pour les métadonnées et analyses",
      en: "JSON and plain-text scripts (.R, .py, .qmd) for metadata and analyses",
    },
  },
];

export const NAMING_CONVENTION_OPTIONS: DmpOption[] = [
  {
    id: "iso-structured",
    label: {
      fr: "YYYYMMDD_PROJET_TYPE_ID_v1 (ASCII, sans espaces ni accents) + dossiers 01_raw à 04_outputs",
      en: "YYYYMMDD_PROJECT_TYPE_ID_v1 (ASCII, no spaces/accents) + 01_raw to 04_outputs folders",
    },
    sentence: {
      fr: "Les fichiers suivent la convention normalisée YYYYMMDD_PROJET_TYPE_ID_vX (caractères ASCII sans espaces ni accents) dans une arborescence immuable séparant 01_raw (lecture seule), 02_processed, 03_analysis et 04_outputs.",
      en: "Files follow the standardized YYYYMMDD_PROJECT_TYPE_ID_vX convention (ASCII characters, no spaces or accents) inside an immutable directory tree separating 01_raw (read-only), 02_processed, 03_analysis, and 04_outputs.",
    },
  },
  {
    id: "participant-turn",
    label: {
      fr: "ID pseudonyme stable (ex. ENT01_T001) + versionnage sémantique",
      en: "Stable pseudonym ID (e.g. ENT01_T001) + semantic versioning",
    },
    sentence: {
      fr: "Chaque unité d'analyse reçoit un identifiant pseudonyme stable (ex. ENT01_T001 pour les tours de parole) sans aucun nom réel dans les noms de fichiers, associé à un versionnage sémantique explicite (v1.0, v1.1).",
      en: "Each analysis unit receives a stable pseudonym identifier (e.g. ENT01_T001 for speaker turns) with zero real names in filenames, paired with explicit semantic versioning (v1.0, v1.1).",
    },
  },
  {
    id: "git-versioned",
    label: {
      fr: "Arborescence reproductible avec versionnage Git pour le code et la documentation",
      en: "Reproducible folder tree with Git version control for code and documentation",
    },
    sentence: {
      fr: "Les scripts, dictionnaires de variables et la documentation sont versionnés sous Git, tandis que les données brutes demeurent dans un dossier distinct en lecture seule exclu du dépôt de code (.gitignore).",
      en: "Analysis scripts, codebooks, and documentation are version-controlled with Git, while raw data remain in a separate read-only directory excluded from code repositories (.gitignore).",
    },
  },
];

// 2. Documentation & métadonnées
export const DOCUMENTATION_OPTIONS: DmpOption[] = [
  {
    id: "readme-root",
    label: {
      fr: "Fichier README.md à la racine (structure, versions, provenance, environnement)",
      en: "Root README.md file (folder tree, versions, provenance, software environment)",
    },
    sentence: {
      fr: "Un fichier README.md maintenu à la racine documente l'arborescence, la provenance des données, les versions logicielles et les instructions de reproduction.",
      en: "A root README.md file documents the directory structure, data provenance, software versions, and reproduction steps.",
    },
  },
  {
    id: "variable-dictionary",
    label: {
      fr: "Dictionnaire de variables / Codebook (libellés, échelles, valeurs manquantes)",
      en: "Variable dictionary / Codebook (labels, scales, missing value codes)",
    },
    sentence: {
      fr: "Un dictionnaire de variables (codebook) décrit chaque champ, ses unités, ses échelles de mesure, ses recodages et les codes de valeurs manquantes.",
      en: "A variable dictionary (codebook) documents every field, unit, measurement scale, recoding rule, and missing-value code.",
    },
  },
  {
    id: "qual-codebook",
    label: {
      fr: "Livre de codes qualitatif, protocole de transcription et journal d'arbitrage",
      en: "Qualitative codebook, transcription protocol, and arbitration audit log",
    },
    sentence: {
      fr: "Un livre de codes qualitatif définit les thèmes, critères d'inclusion/exclusion, règles de transcription et décisions d'arbitrage inter-juges.",
      en: "A qualitative codebook defines themes, inclusion/exclusion criteria, transcription rules, and inter-rater arbitration decisions.",
    },
  },
  {
    id: "data-lineage",
    label: {
      fr: "Journal des transformations et contrôle d'intégrité (checksums SHA-256)",
      en: "Transformation log and integrity verification (SHA-256 checksums)",
    },
    sentence: {
      fr: "Un journal des transformations et des empreintes cryptographiques SHA-256 assurent la traçabilité entre les données brutes et les jeux dérivés.",
      en: "A data transformation log and SHA-256 cryptographic checksums preserve traceability between raw inputs and derived datasets.",
    },
  },
];

export const METADATA_STANDARD_OPTIONS: DmpOption[] = [
  {
    id: "ddi-datacite",
    label: {
      fr: "DDI (Data Documentation Initiative) & DataCite (standard Borealis / SHS)",
      en: "DDI (Data Documentation Initiative) & DataCite (Borealis / SSH standard)",
    },
    sentence: {
      fr: "Les métadonnées descriptives suivront les standards DDI (Data Documentation Initiative) et DataCite, nativement compatibles avec Borealis / Dataverse et le DFDR.",
      en: "Descriptive metadata will follow the DDI (Data Documentation Initiative) and DataCite standards, natively supported by Borealis / Dataverse and FRDR.",
    },
  },
  {
    id: "datacite-dublin",
    label: {
      fr: "DataCite & Dublin Core (interdisciplinaire, Zenodo / dépôts institutionnels)",
      en: "DataCite & Dublin Core (interdisciplinary, Zenodo / institutional repositories)",
    },
    sentence: {
      fr: "Les métadonnées suivront les schémas DataCite et Dublin Core (identifiants ORCID, mots-clés contrôlés, provenance et licence).",
      en: "Metadata will adhere to DataCite and Dublin Core schemas (ORCID identifiers, controlled keywords, provenance, and licensing).",
    },
  },
  {
    id: "readme-schema",
    label: {
      fr: "README structuré (Cornell / Alliance) + métadonnées dépôt",
      en: "Structured README (Cornell / Alliance template) + repository metadata",
    },
    sentence: {
      fr: "La documentation adoptera le gabarit README structuré recommandé par l'Alliance de recherche numérique du Canada, complété par les champs de métadonnées du dépôt cible.",
      en: "Documentation will use the structured README template recommended by the Digital Research Alliance of Canada, paired with the target repository metadata fields.",
    },
  },
];

// 3. Stockage & sauvegarde
export const STORAGE_CONTROL_OPTIONS: DmpOption[] = [
  {
    id: "rule-321",
    label: {
      fr: "Règle 3-2-1 : 3 copies, 2 supports distincts, 1 copie hors site institutionnelle",
      en: "3-2-1 rule: 3 copies, 2 distinct media types, 1 off-site institutional copy",
    },
    sentence: {
      fr: "Les sauvegardes appliquent la règle 3-2-1 : trois copies des données sur au moins deux supports distincts, dont une copie distante hébergée sur une infrastructure institutionnelle sécurisée.",
      en: "Backups follow the 3-2-1 rule: three copies across at least two distinct storage media, including one off-site copy hosted on secure institutional infrastructure.",
    },
  },
  {
    id: "full-disk-encryption",
    label: {
      fr: "Chiffrement intégral des postes (BitLocker / FileVault) et volumes chiffrés (VeraCrypt)",
      en: "Full-disk workstation encryption (BitLocker / FileVault) & encrypted volumes (VeraCrypt)",
    },
    sentence: {
      fr: "Tous les postes de travail et supports externes utilisés pour le projet disposent d'un chiffrement intégral actif (BitLocker, FileVault ou conteneur VeraCrypt AES-256).",
      en: "All project workstations and removable drives enforce full-disk encryption (BitLocker, FileVault, or AES-256 VeraCrypt containers).",
    },
  },
  {
    id: "institutional-server",
    label: {
      fr: "Serveur institutionnel universitaire / infrastructure souveraine canadienne (MFA)",
      en: "University institutional server / Canadian sovereign infrastructure (MFA)",
    },
    sentence: {
      fr: "Le stockage actif est hébergé sur les serveurs sécurisés de l'établissement (ou l'infrastructure de l'Alliance de recherche numérique du Canada) avec authentification multifacteur (MFA) et journalisation des accès.",
      en: "Active storage resides on university-managed secure servers (or Digital Research Alliance of Canada infrastructure) protected by multi-factor authentication (MFA) and access logging.",
    },
  },
  {
    id: "airgapped-raw",
    label: {
      fr: "Traitement local hors ligne des fichiers audio/bruts identifiants (zéro cloud grand public)",
      en: "Offline local processing for raw identifying audio/files (zero consumer cloud)",
    },
    sentence: {
      fr: "Les fichiers bruts contenant des identifiants directs (notamment les enregistrements audio) sont traités exclusivement en local hors ligne et ne sont jamais téléversés vers des services infonuagiques grand public.",
      en: "Raw files containing direct identifiers (especially audio recordings) are processed strictly offline on local encrypted hardware and never uploaded to consumer cloud services.",
    },
  },
  {
    id: "role-access",
    label: {
      fr: "Accès restreint selon le principe du moindre privilège (équipe autorisée uniquement)",
      en: "Least-privilege role-based access (authorized research team only)",
    },
    sentence: {
      fr: "L'accès aux répertoires actifs est limité aux membres nominativement autorisés de l'équipe selon le principe du moindre privilège, sans comptes partagés.",
      en: "Access to active directories is restricted to named authorized team members under least-privilege permissions, with no shared credentials.",
    },
  },
];

export const BACKUP_STRATEGY_OPTIONS: DmpOption[] = [
  {
    id: "daily-auto",
    label: {
      fr: "Sauvegarde automatique quotidienne + test de restauration semestriel",
      en: "Automated daily backups + semi-annual restore verification",
    },
    sentence: {
      fr: "Des sauvegardes incrémentales automatiques sont effectuées quotidiennement sur l'infrastructure institutionnelle, avec vérification périodique de l'intégrité et test de restauration tous les six mois.",
      en: "Automated incremental backups run daily to institutional infrastructure, paired with periodic integrity checks and semi-annual restore drills.",
    },
  },
  {
    id: "weekly-milestone",
    label: {
      fr: "Sauvegarde hebdomadaire + instantané horodaté à chaque jalon majeur",
      en: "Weekly backups + timestamped snapshot at every major milestone",
    },
    sentence: {
      fr: "Une sauvegarde chiffrée hebdomadaire est complétée par un instantané horodaté en lecture seule à chaque étape clé (fin de collecte, gel du jeu nettoyé, soumission d'article).",
      en: "Weekly encrypted backups are supplemented by read-only timestamped snapshots at every major milestone (end of collection, cleaned dataset freeze, manuscript submission).",
    },
  },
];

// 4. Conservation & préservation long terme
export const RETENTION_OPTIONS: Array<{
  id: RetentionPeriodId;
  label: Record<Locale, string>;
  sentence: Record<Locale, string>;
}> = [
  {
    id: "5-years",
    label: {
      fr: "5 ans après la dernière publication (minimum courant)",
      en: "5 years after final publication (common minimum)",
    },
    sentence: {
      fr: "Les données de recherche et la documentation associée seront conservées pendant au moins 5 ans après la dernière publication ou la fin officielle du projet, conformément aux politiques institutionnelles et des organismes subventionnaires.",
      en: "Research data and accompanying documentation will be retained for at least 5 years following final publication or project completion, in line with institutional and funder policies.",
    },
  },
  {
    id: "7-years",
    label: {
      fr: "7 ans après la fin du projet / dernière publication",
      en: "7 years after project end / final publication",
    },
    sentence: {
      fr: "Les données seront conservées de façon sécurisée pendant 7 ans suivant la fin du projet ou la dernière publication afin de permettre la vérification scientifique et les réanalyses autorisées.",
      en: "Data will be securely preserved for 7 years following project completion or final publication to support scientific verification and authorized reanalysis.",
    },
  },
  {
    id: "10-years",
    label: {
      fr: "10 ans (données longitudinales / santé / SHS à forte valeur patrimoniale)",
      en: "10 years (longitudinal / health / high-value datasets)",
    },
    sentence: {
      fr: "Compte tenu de la valeur scientifique et longitudinale du corpus, les données préservées seront conservées pendant 10 ans après la fin du projet.",
      en: "Given the scientific and longitudinal value of the corpus, preserved data will be retained for 10 years after project completion.",
    },
  },
  {
    id: "permanent",
    label: {
      fr: "Préservation à long terme / permanente dans un dépôt pérenne certifié",
      en: "Long-term / permanent preservation in a certified trusted repository",
    },
    sentence: {
      fr: "Les jeux de données anonymisés et la documentation méthodologique feront l'objet d'une préservation pérenne dans un dépôt institutionnel ou national certifié offrant un identifiant persistant (DOI).",
      en: "Anonymized datasets and methodological documentation will undergo long-term preservation in a certified institutional or national repository providing a persistent DOI.",
    },
  },
];

export const PRESERVATION_MEASURE_OPTIONS: DmpOption[] = [
  {
    id: "convert-open",
    label: {
      fr: "Conversion avant archivage vers des formats ouverts non propriétaires",
      en: "Pre-archive conversion into open, non-proprietary file formats",
    },
    sentence: {
      fr: "Avant l'archivage final, tous les fichiers propriétaires (ex. .sav, .xlsx, .docx) sont convertis vers des formats ouverts pérennes (.csv UTF-8, .txt/.md, .pdf/A, .qdpx).",
      en: "Prior to archival, all proprietary files (e.g. .sav, .xlsx, .docx) are converted into open, preservation-grade formats (.csv UTF-8, .txt/.md, .pdf/A, .qdpx).",
    },
  },
  {
    id: "sha256-manifest",
    label: {
      fr: "Génération d'un manifeste d'empreintes SHA-256 pour prévenir la corruption",
      en: "Generation of a SHA-256 checksum manifest to prevent bit-rot",
    },
    sentence: {
      fr: "Un manifeste d'empreintes SHA-256 est joint au paquet d'archivage afin de vérifier l'intégrité binaire des fichiers dans le temps.",
      en: "A SHA-256 checksum manifest accompanies the archival package to verify file integrity over time.",
    },
  },
  {
    id: "destroy-raw-identifiers",
    label: {
      fr: "Destruction sécurisée des enregistrements bruts et de la table de correspondance à l'échéance",
      en: "Secure destruction of raw recordings and correspondence key at retention end",
    },
    sentence: {
      fr: "Les fichiers audio bruts et la table de correspondance seront détruits de façon sécurisée (effacement cryptographique) dès l'expiration du délai éthique prévu, tandis que les produits anonymisés et scripts pourront être conservés plus longtemps.",
      en: "Raw audio recordings and the correspondence key will be securely destroyed (cryptographic erasure) once the ethics-approved retention window expires, while anonymized outputs and scripts may be preserved longer.",
    },
  },
  {
    id: "appraisal-selection",
    label: {
      fr: "Tri documenté : archivage des données nettoyées, scripts et instruments (exclusion des fichiers temporaires)",
      en: "Documented appraisal: archiving cleaned datasets, scripts, and instruments (excluding scratch files)",
    },
    sentence: {
      fr: "Une sélection raisonnée distingue les actifs à préserver (jeu nettoyé, dictionnaire de variables, scripts, instruments, PGD) des fichiers temporaires ou intermédiaires à purger en fin de projet.",
      en: "A documented appraisal separates assets slated for preservation (cleaned dataset, codebook, scripts, instruments, DMP) from temporary or scratch files purged at project close.",
    },
  },
];

// 5. Partage & réutilisation
export const ACCESS_LEVEL_OPTIONS: Array<{
  id: AccessLevel;
  label: Record<Locale, string>;
  sentence: Record<Locale, string>;
}> = [
  {
    id: "open",
    label: {
      fr: "Accès ouvert (données anonymisées + scripts + documentation)",
      en: "Open access (anonymized data + scripts + documentation)",
    },
    sentence: {
      fr: "Les données anonymisées, le dictionnaire de variables et les scripts d'analyse seront diffusés en accès ouvert selon les principes FAIR (Facile à trouver, Accessible, Interopérable, Réutilisable).",
      en: "Anonymized datasets, the codebook, and analysis scripts will be shared in open access in accordance with the FAIR principles (Findable, Accessible, Interoperable, Reusable).",
    },
  },
  {
    id: "controlled",
    label: {
      fr: "Accès contrôlé / médié (métadonnées ouvertes + accès sur demande vérifiée)",
      en: "Controlled / mediated access (open metadata + access upon vetted request)",
    },
    sentence: {
      fr: "En raison de la sensibilité résiduelle du corpus, les métadonnées, instruments et scripts seront ouverts, tandis que le jeu de données pseudonymisé sera placé en accès contrôlé (médié par le dépôt avec entente d'utilisation de données et preuve d'approbation éthique).",
      en: "Due to residual data sensitivity, metadata, instruments, and scripts will be openly accessible, while the pseudonymized dataset will be placed under controlled access (mediated through the repository via a data-use agreement and ethics verification).",
    },
  },
  {
    id: "metadata-only",
    label: {
      fr: "Métadonnées, instruments et livre de codes ouverts uniquement (données brutes non partageables)",
      en: "Open metadata, instruments & codebook only (raw participant data cannot be shared)",
    },
    sentence: {
      fr: "Conformément aux engagements de confidentialité auprès des participants, les données individuelles ne seront pas diffusées publiquement ; seuls les métadonnées descriptives, le protocole, le livre de codes, les instruments et les synthèses agrégées (avec masquage des cellules n < 5) seront déposés en accès ouvert.",
      en: "In keeping with participant confidentiality commitments, individual-level data will not be publicly released; only descriptive metadata, the protocol, codebook, instruments, and aggregated outputs (with n < 5 cell suppression) will be openly deposited.",
    },
  },
];

export const PREREGISTRATION_OPTIONS: Array<{
  id: PreregistrationPlatform;
  label: Record<Locale, string>;
  sentence: Record<Locale, string>;
}> = [
  {
    id: "osf-registries",
    label: {
      fr: "OSF Registries (préenregistrement horodaté du protocole / plan d'analyse / PGD)",
      en: "OSF Registries (timestamped preregistration of protocol / analysis plan / DMP)",
    },
    sentence: {
      fr: "Le protocole d'étude, le plan d'analyse et la version figée du présent PGD seront préenregistrés de façon horodatée sur **OSF Registries** (plateforme dédiée exclusivement au préenregistrement méthodologique, distincte du dépôt de données).",
      en: "The study protocol, analysis plan, and frozen snapshot of this DMP will be timestamped on **OSF Registries** (used strictly for methodological preregistration, distinct from long-term data deposit).",
    },
  },
  {
    id: "aspredicted",
    label: {
      fr: "AsPredicted (préenregistrement court d'hypothèses)",
      en: "AsPredicted (concise hypothesis preregistration)",
    },
    sentence: {
      fr: "Les hypothèses et variables principales seront préenregistrées sur AsPredicted avant l'analyse confirmatoire, et référencées dans la documentation du jeu de données.",
      en: "Primary hypotheses and variables will be preregistered on AsPredicted prior to confirmatory analysis and cross-referenced in the dataset documentation.",
    },
  },
  {
    id: "institutional-registry",
    label: {
      fr: "Registre disciplinaire ou clinique (ex. PROSPERO, ClinicalTrials.gov)",
      en: "Disciplinary or clinical registry (e.g. PROSPERO, ClinicalTrials.gov)",
    },
    sentence: {
      fr: "Le protocole sera enregistré sur un registre disciplinaire reconnu (ex. PROSPERO ou registre clinique applicable) avant le début de la collecte ou du criblage.",
      en: "The protocol will be registered in a recognized disciplinary registry (e.g. PROSPERO or applicable clinical registry) prior to data collection or screening.",
    },
  },
  {
    id: "none",
    label: {
      fr: "Aucun préenregistrement formel prévu à cette étape",
      en: "No formal preregistration planned at this stage",
    },
    sentence: {
      fr: "Aucun préenregistrement formel n'est prévu pour cette étude exploratoire ; les étapes méthodologiques seront néanmoins horodatées et documentées dans le journal de recherche.",
      en: "No formal preregistration is planned for this exploratory study; methodological decisions will nonetheless be timestamped and documented in the research log.",
    },
  },
];

export const DATA_REPOSITORY_OPTIONS: Array<{
  id: DataRepositoryId;
  label: Record<Locale, string>;
  sentence: Record<Locale, string>;
}> = [
  {
    id: "borealis",
    label: {
      fr: "Borealis (dépôt Dataverse canadien — recommandé universités QC/CA)",
      en: "Borealis (Canadian Dataverse repository — recommended for CA universities)",
    },
    sentence: {
      fr: "Le dépôt pérenne des données (ou des métadonnées et instruments) sera effectué dans **Borealis** (le dépôt Dataverse canadien hébergé au Canada), avec attribution d'un DOI persistant et support natif de l'accès contrôlé.",
      en: "Long-term deposit of the dataset (or metadata and instruments) will be completed in **Borealis** (the Canadian Dataverse repository hosted in Canada), providing a persistent DOI and native controlled-access support.",
    },
  },
  {
    id: "frdr",
    label: {
      fr: "FRDR / DFDR (Dépôt fédéré de données de recherche — Alliance Canada)",
      en: "FRDR / DFDR (Federated Research Data Repository — Digital Research Alliance)",
    },
    sentence: {
      fr: "Le dépôt pérenne sera assuré via le **DFDR / FRDR** (Dépôt fédéré de données de recherche de l'Alliance de recherche numérique du Canada), offrant curation nationale, préservation longue durée et DOI persistant.",
      en: "Long-term preservation and sharing will use **FRDR / DFDR** (Federated Research Data Repository of the Digital Research Alliance of Canada), providing national curation, long-term preservation, and a persistent DOI.",
    },
  },
  {
    id: "zenodo",
    label: {
      fr: "Zenodo (dépôt ouvert CERN — idéal scripts, codebooks et jeux ouverts)",
      en: "Zenodo (CERN open repository — ideal for scripts, codebooks & open datasets)",
    },
    sentence: {
      fr: "Les jeux anonymisés, livres de codes, instruments et scripts seront archivés sur **Zenodo** avec attribution d'un DOI persistant versionné.",
      en: "Anonymized datasets, codebooks, instruments, and analysis scripts will be archived on **Zenodo** with versioned persistent DOIs.",
    },
  },
  {
    id: "institutional-repo",
    label: {
      fr: "Dépôt institutionnel universitaire certifié",
      en: "Certified university institutional repository",
    },
    sentence: {
      fr: "Le dépôt des fichiers partageables et des métadonnées descriptives sera effectué dans le dépôt institutionnel de l'université d'attache avec identifiant persistant.",
      en: "Shareable files and descriptive metadata will be deposited in the home university's institutional repository with a persistent identifier.",
    },
  },
  {
    id: "no-deposit",
    label: {
      fr: "Aucun dépôt public de données brutes (justification éthique documentée + dépôt métadonnées/scripts sur Borealis ou Zenodo)",
      en: "No public raw data deposit (documented ethics rationale + metadata/scripts on Borealis or Zenodo)",
    },
    sentence: {
      fr: "Les données individuelles ne feront pas l'objet d'un dépôt ouvert en raison des contraintes éthiques et de ré-identification ; une fiche descriptive (métadonnées, guide, livre de codes et scripts) sera toutefois déposée sur Borealis ou Zenodo avec DOI.",
      en: "Individual-level data will not be openly deposited due to ethics and re-identification constraints; however, a descriptive record (metadata, guides, codebook, and scripts) will be deposited in Borealis or Zenodo with a DOI.",
    },
  },
];

export const LICENSE_OPTIONS: Array<{
  id: LicenseId;
  label: Record<Locale, string>;
}> = [
  {
    id: "cc-by-4",
    label: {
      fr: "CC BY 4.0 (attribution requise — données & documentation)",
      en: "CC BY 4.0 (attribution required — data & documentation)",
    },
  },
  {
    id: "cc0",
    label: {
      fr: "CC0 1.0 (domaine public — données tabulaires réutilisables)",
      en: "CC0 1.0 (public domain dedication — reusable tabular data)",
    },
  },
  {
    id: "restricted-agreement",
    label: {
      fr: "Entente d'utilisation de données (accès contrôlé sur demande)",
      en: "Data Use Agreement (controlled access upon request)",
    },
  },
  {
    id: "mit-code",
    label: {
      fr: "CC BY 4.0 pour les données/docs + licence MIT pour les scripts",
      en: "CC BY 4.0 for data/docs + MIT license for analysis scripts",
    },
  },
];

export const EMBARGO_OPTIONS: Array<{
  id: EmbargoPeriodId;
  label: Record<Locale, string>;
}> = [
  { id: "none", label: { fr: "Aucun embargo (diffusion dès la validation)", en: "No embargo (release upon validation)" } },
  { id: "on-publication", label: { fr: "À la parution de l'article principal", en: "Upon publication of the primary article" } },
  { id: "12-months", label: { fr: "Embargo de 12 mois (finalisation thèse / articles)", en: "12-month embargo (thesis / articles completion)" } },
  { id: "24-months", label: { fr: "Embargo de 24 mois maximum", en: "24-month maximum embargo" } },
];

// 6. Responsabilités & ressources
export const RESPONSIBILITY_OPTIONS: DmpOption[] = [
  {
    id: "pi-steward",
    label: {
      fr: "Direction de recherche / Chercheur principal responsable ultime du PGD et de sa mise à jour",
      en: "Principal Investigator / supervisor holds overall accountability for the DMP and revisions",
    },
    sentence: {
      fr: "La direction de recherche (chercheur ou chercheuse principal·e) assume la responsabilité globale de la gouvernance des données, de la révision périodique du PGD et de la conformité aux exigences des organismes subventionnaires.",
      en: "The Principal Investigator (or research supervisor) holds overall accountability for data governance, periodic DMP revisions, and compliance with funder policies.",
    },
  },
  {
    id: "daily-curation",
    label: {
      fr: "Coordination / étudiant·e responsable de la curation quotidienne, du nommage et du codebook",
      en: "Research coordinator / student handles day-to-day curation, naming, and codebook updates",
    },
    sentence: {
      fr: "La gestion opérationnelle quotidienne (contrôle qualité, conventions de nommage, mise à jour du README et du dictionnaire de variables) est assurée par la personne coordonnatrice ou étudiante désignée sous supervision directe.",
      en: "Day-to-day operational curation (quality checks, naming conventions, README and codebook updates) is carried out by the designated coordinator or trainee under direct supervision.",
    },
  },
  {
    id: "co-investigators",
    label: {
      fr: "Co-chercheurs soumis aux mêmes règles de chiffrement, accès et intégrité",
      en: "Co-investigators bound by identical encryption, access, and integrity protocols",
    },
    sentence: {
      fr: "Chaque co-chercheur et auxiliaire signe un engagement de confidentialité interne et applique les mêmes normes de chiffrement, de stockage et de citation.",
      en: "Every co-investigator and research assistant signs an internal confidentiality commitment and adheres to identical encryption, storage, and attribution standards.",
    },
  },
  {
    id: "offboarding-revocation",
    label: {
      fr: "Procédure d'arrivée/départ : révocation des accès et transfert documenté",
      en: "Onboarding/offboarding workflow: access revocation and documented handover",
    },
    sentence: {
      fr: "À la fin du mandat de tout membre de l'équipe (diplomation, fin de contrat), ses accès aux répertoires actifs sont révoqués sous 48 heures et la propriété des fichiers est transférée au dossier institutionnel principal.",
      en: "Upon any team member's departure (graduation or contract end), active repository permissions are revoked within 48 hours and file stewardship is formally transferred to the institutional lead.",
    },
  },
];

export const RESOURCE_OPTIONS: DmpOption[] = [
  {
    id: "library-rdm",
    label: {
      fr: "Soutien des services de bibliothèque (GDR / curation Borealis)",
      en: "University library RDM & Borealis curation support",
    },
    sentence: {
      fr: "L'équipe s'appuie sur le service de gestion des données de recherche (GDR) de la bibliothèque universitaire pour la révision du PGD et la curation du dépôt.",
      en: "The team leverages university library Research Data Management (RDM) specialists for DMP review and repository curation.",
    },
  },
  {
    id: "institutional-it",
    label: {
      fr: "Infrastructure TI institutionnelle (stockage chiffré, sauvegardes, MFA)",
      en: "Institutional IT infrastructure (encrypted storage, backups, MFA)",
    },
    sentence: {
      fr: "Le stockage actif sécurisé et les sauvegardes automatisées sont fournis par les services TI de l'établissement sans coût additionnel majeur.",
      en: "Secure active storage and automated backups are provided by institutional IT services.",
    },
  },
  {
    id: "alliance-hpc",
    label: {
      fr: "Infrastructure nationale Alliance / Calcul Québec (stockage ou calcul)",
      en: "Digital Research Alliance / Calcul Québec national infrastructure",
    },
    sentence: {
      fr: "Pour les traitements lourds ou volumes importants, l'équipe mobilise l'infrastructure souveraine de l'Alliance de recherche numérique du Canada / Calcul Québec.",
      en: "For compute-intensive processing or large volumes, the team uses sovereign Digital Research Alliance of Canada / Calcul Québec infrastructure.",
    },
  },
  {
    id: "dedicated-budget",
    label: {
      fr: "Temps humain et ligne budgétaire dédiés à la dé-identification et à l'archivage",
      en: "Dedicated staff hours and budget line for de-identification and archiving",
    },
    sentence: {
      fr: "Des heures dédiées à la dé-identification, à la documentation (codebook) et à la préparation du dépôt final sont explicitement prévues dans le calendrier et le budget du projet.",
      en: "Dedicated time for de-identification, codebook documentation, and final repository packaging is explicitly allocated in the project schedule and budget.",
    },
  },
];

// 7. Éthique & conformité légale
export const ETHICS_OPTIONS: DmpOption[] = [
  {
    id: "cer-reb",
    label: {
      fr: "Approbation préalable d'un comité d'éthique de la recherche (CER / REB) et respect de l'EPTC 2",
      en: "Prior Research Ethics Board (REB / IRB) approval and TCPS 2 compliance",
    },
    sentence: {
      fr: "Aucune collecte auprès de participants humains ne débute avant l'obtention du certificat d'approbation du comité d'éthique de la recherche (CER / REB), dans le respect intégral de l'Énoncé de politique des trois conseils (EPTC 2).",
      en: "No human-subject data collection begins prior to Research Ethics Board (REB / IRB) certification, in full compliance with the Tri-Council Policy Statement (TCPS 2).",
    },
  },
  {
    id: "consent-reuse",
    label: {
      fr: "Consentement libre et éclairé précisant conservation, réutilisation et modalités de dépôt",
      en: "Informed consent explicitly covering retention, secondary reuse, and deposit terms",
    },
    sentence: {
      fr: "Les formulaires de consentement libre et éclairé informent explicitement les participants des durées de conservation, des mesures de protection de la vie privée et, le cas échéant, des conditions de partage contrôlé ou d'utilisation secondaire des données anonymisées.",
      en: "Informed consent forms explicitly detail retention periods, privacy safeguards, and, where applicable, conditions for controlled sharing or secondary reuse of anonymized data.",
    },
  },
  {
    id: "offline-correspondence-key",
    label: {
      fr: "Pseudonymisation immédiate + table de correspondance strictement hors ligne et chiffrée",
      en: "Immediate pseudonymization + strictly offline encrypted correspondence table",
    },
    sentence: {
      fr: "Les données sont pseudonymisées dès l'ingestion à l'aide de codes alphanumériques stables ; la table de correspondance reliant identités réelles et pseudonymes est conservée séparément dans un conteneur chiffré strictement hors ligne, accessible uniquement à la direction de recherche.",
      en: "Data are pseudonymized upon ingestion using stable alphanumeric IDs; the correspondence key linking real identities to pseudonyms is stored separately inside a strictly offline encrypted container accessible only to the Principal Investigator.",
    },
  },
  {
    id: "small-cell-suppression",
    label: {
      fr: "Contrôle des identifiants indirects et masquage des faibles effectifs (cellules n < 5)",
      en: "Indirect-identifier review and small-cell suppression (n < 5)",
    },
    sentence: {
      fr: "Avant toute diffusion, partage ou publication, les tableaux et extraits sont vérifiés afin d'éliminer les identifiants indirects et de masquer systématiquement les cellules à faible effectif (n < 5) ainsi que les risques de recalcul secondaire.",
      en: "Prior to any release, sharing, or publication, tables and excerpts undergo indirect-identifier review with systematic small-cell suppression (n < 5) and secondary disclosure checks.",
    },
  },
  {
    id: "institutional-privacy",
    label: {
      fr: "Conformité aux politiques institutionnelles de sécurité de l'information et de gouvernance des données",
      en: "Compliance with institutional information security and data governance policies",
    },
    sentence: {
      fr: "L'ensemble du cycle de vie des données respecte la politique institutionnelle de gestion des données de recherche, les normes de sécurité de l'information de l'établissement et les obligations contractuelles applicables.",
      en: "The entire data lifecycle complies with the institution's Research Data Management policy, information security standards, and applicable contractual obligations.",
    },
  },
  {
    id: "indigenous-care-ocap",
    label: {
      fr: "Principes PCAP® / CARE de souveraineté des données autochtones (si applicable au projet)",
      en: "OCAP® / CARE Indigenous data sovereignty principles (where applicable)",
    },
    sentence: {
      fr: "Lorsque la recherche concerne des communautés autochtones, la gouvernance, la propriété, le contrôle, l'accès et la possession des données sont co-définis avec les partenaires communautaires selon les principes PCAP® (OCAP®) et CARE.",
      en: "Where research involves Indigenous communities, data governance, ownership, control, access, and possession are co-defined with community partners in accordance with OCAP® and CARE principles.",
    },
  },
];

export const DMP_PRESETS: Record<
  DmpPresetId,
  {
    id: DmpPresetId;
    label: Record<Locale, string>;
    description: Record<Locale, string>;
    build: (locale: Locale) => DmpConfig;
  }
> = {
  qualitative: {
    id: "qualitative",
    label: {
      fr: "Entretiens qualitatifs",
      en: "Qualitative interviews",
    },
    description: {
      fr: "Audio local hors ligne, transcriptions pseudonymisées, REFI-QDA, table de correspondance séparée et partage métadonnées/livre de codes.",
      en: "Offline local audio, pseudonymized transcripts, REFI-QDA, offline correspondence key, and metadata/codebook sharing.",
    },
    build: (locale) => ({
      schemaVersion: 1,
      preset: "qualitative",
      meta: {
        title:
          locale === "en"
            ? "Lived Experiences of Early-Career Clinicians in Community Care"
            : "Expériences vécues du personnel clinicien en début de pratique communautaire",
        principalInvestigator: "Dre Camille Bouchard",
        institution:
          locale === "en"
            ? "Université Laval — Faculty of Social Sciences"
            : "Université Laval — Faculté des sciences sociales",
        funder: "frq",
        version: "v1.0",
        date: new Date().toISOString().slice(0, 10),
        orcidOrContact: "0000-0002-1825-0097",
      },
      dataTypes: ["interviews-audio", "field-notes", "instruments"],
      openFormats: ["txt-md", "wav-flac", "qdpx", "pdfa"],
      namingConvention: "participant-turn",
      estimatedVolume:
        locale === "en"
          ? "Approx. 25 GB (30 interviews, lossless audio + transcripts + REFI-QDA project)"
          : "Environ 25 Go (30 entretiens audio sans perte + transcriptions + projet REFI-QDA)",
      collectionNotes: "",
      documentationItems: ["readme-root", "qual-codebook", "data-lineage"],
      metadataStandard: "ddi-datacite",
      documentationNotes: "",
      storageControls: [
        "rule-321",
        "full-disk-encryption",
        "institutional-server",
        "airgapped-raw",
        "role-access",
      ],
      backupStrategy: "daily-auto",
      storageNotes: "",
      retentionPeriod: "5-years",
      preservationMeasures: [
        "convert-open",
        "sha256-manifest",
        "destroy-raw-identifiers",
        "appraisal-selection",
      ],
      preservationNotes: "",
      accessLevel: "metadata-only",
      preregistrationPlatform: "osf-registries",
      dataRepository: "borealis",
      license: "cc-by-4",
      embargoPeriod: "on-publication",
      sharingNotes: "",
      responsibilityItems: [
        "pi-steward",
        "daily-curation",
        "co-investigators",
        "offboarding-revocation",
      ],
      resourceItems: ["library-rdm", "institutional-it", "dedicated-budget"],
      responsibilityNotes: "",
      ethicsItems: [
        "cer-reb",
        "consent-reuse",
        "offline-correspondence-key",
        "institutional-privacy",
      ],
      ethicsNotes: "",
    }),
  },
  quantitative: {
    id: "quantitative",
    label: {
      fr: "Enquête quantitative / données secondaires",
      en: "Quantitative survey / secondary data",
    },
    description: {
      fr: "CSV UTF-8, dictionnaire DDI, scripts R/Python, masquage n < 5, préenregistrement OSF Registries et dépôt Borealis / FRDR.",
      en: "UTF-8 CSV, DDI codebook, R/Python scripts, n < 5 cell suppression, OSF Registries preregistration, and Borealis / FRDR deposit.",
    },
    build: (locale) => ({
      schemaVersion: 1,
      preset: "quantitative",
      meta: {
        title:
          locale === "en"
            ? "Longitudinal Survey on Student Academic Persistence and Wellbeing"
            : "Enquête longitudinale sur la persévérance et le bien-être universitaire",
        principalInvestigator: "Pr Marc-Antoine Tremblay",
        institution:
          locale === "en"
            ? "Université de Montréal — Department of Psychology"
            : "Université de Montréal — Département de psychologie",
        funder: "tri-agency",
        version: "v1.0",
        date: new Date().toISOString().slice(0, 10),
        orcidOrContact: "0000-0001-5109-3700",
      },
      dataTypes: [
        "survey-tabular",
        "secondary-data",
        "analysis-code",
        "instruments",
      ],
      openFormats: ["csv-tsv", "txt-md", "json-scripts", "pdfa"],
      namingConvention: "git-versioned",
      estimatedVolume:
        locale === "en"
          ? "Approx. 2 GB (survey waves CSV, DDI codebook, R/Quarto reproduction pipeline)"
          : "Environ 2 Go (vagues d'enquête CSV, codebook DDI, scripts de reproduction R/Quarto)",
      collectionNotes: "",
      documentationItems: [
        "readme-root",
        "variable-dictionary",
        "data-lineage",
      ],
      metadataStandard: "ddi-datacite",
      documentationNotes: "",
      storageControls: [
        "rule-321",
        "full-disk-encryption",
        "institutional-server",
        "role-access",
      ],
      backupStrategy: "daily-auto",
      storageNotes: "",
      retentionPeriod: "7-years",
      preservationMeasures: [
        "convert-open",
        "sha256-manifest",
        "appraisal-selection",
      ],
      preservationNotes: "",
      accessLevel: "open",
      preregistrationPlatform: "osf-registries",
      dataRepository: "borealis",
      license: "mit-code",
      embargoPeriod: "on-publication",
      sharingNotes: "",
      responsibilityItems: [
        "pi-steward",
        "daily-curation",
        "offboarding-revocation",
      ],
      resourceItems: ["library-rdm", "institutional-it", "alliance-hpc"],
      responsibilityNotes: "",
      ethicsItems: [
        "cer-reb",
        "consent-reuse",
        "small-cell-suppression",
        "institutional-privacy",
      ],
      ethicsNotes: "",
    }),
  },
  mixed: {
    id: "mixed",
    label: {
      fr: "Méthodes mixtes",
      en: "Mixed methods",
    },
    description: {
      fr: "Volet quantitatif + qualitatif intégré, accès différencié (contrôlé sur Borealis/FRDR + scripts/codebook ouverts) et OSF Registries.",
      en: "Integrated quant + qual strands, tiered sharing (controlled Borealis/FRDR + open scripts/codebook), and OSF Registries.",
    },
    build: (locale) => ({
      schemaVersion: 1,
      preset: "mixed",
      meta: {
        title:
          locale === "en"
            ? "Mixed-Methods Evaluation of Open-Science Training Across Faculties"
            : "Évaluation par méthodes mixtes de formations en science ouverte",
        principalInvestigator: "Pre Nadia Benali",
        institution:
          locale === "en"
            ? "Université de Sherbrooke — Faculty of Education"
            : "Université de Sherbrooke — Faculté d'éducation",
        funder: "tri-agency",
        version: "v1.0",
        date: new Date().toISOString().slice(0, 10),
        orcidOrContact: "0000-0003-1415-9265",
      },
      dataTypes: [
        "survey-tabular",
        "interviews-audio",
        "analysis-code",
        "instruments",
      ],
      openFormats: ["csv-tsv", "txt-md", "qdpx", "json-scripts", "pdfa"],
      namingConvention: "iso-structured",
      estimatedVolume:
        locale === "en"
          ? "Approx. 18 GB (survey tables, 20 interview transcripts/audio, R scripts & REFI-QDA)"
          : "Environ 18 Go (tableaux d'enquête, 20 entretiens audio/transcriptions, scripts R & REFI-QDA)",
      collectionNotes: "",
      documentationItems: [
        "readme-root",
        "variable-dictionary",
        "qual-codebook",
        "data-lineage",
      ],
      metadataStandard: "ddi-datacite",
      documentationNotes: "",
      storageControls: [
        "rule-321",
        "full-disk-encryption",
        "institutional-server",
        "airgapped-raw",
        "role-access",
      ],
      backupStrategy: "daily-auto",
      storageNotes: "",
      retentionPeriod: "7-years",
      preservationMeasures: [
        "convert-open",
        "sha256-manifest",
        "destroy-raw-identifiers",
        "appraisal-selection",
      ],
      preservationNotes: "",
      accessLevel: "controlled",
      preregistrationPlatform: "osf-registries",
      dataRepository: "frdr",
      license: "restricted-agreement",
      embargoPeriod: "12-months",
      sharingNotes: "",
      responsibilityItems: [
        "pi-steward",
        "daily-curation",
        "co-investigators",
        "offboarding-revocation",
      ],
      resourceItems: ["library-rdm", "institutional-it", "dedicated-budget"],
      responsibilityNotes: "",
      ethicsItems: [
        "cer-reb",
        "consent-reuse",
        "offline-correspondence-key",
        "small-cell-suppression",
        "institutional-privacy",
      ],
      ethicsNotes: "",
    }),
  },
};

export function createDefaultDmpConfig(
  preset: DmpPresetId = "mixed",
  locale: Locale = "fr"
): DmpConfig {
  return DMP_PRESETS[preset].build(locale);
}

export function getDmpSectionSummaries(config: DmpConfig): DmpSectionSummary[] {
  return [
    {
      number: 1,
      id: "collection",
      title: {
        fr: "Collecte des données",
        en: "Data Collection",
      },
      complete:
        config.dataTypes.length > 0 &&
        config.openFormats.length > 0 &&
        Boolean(config.namingConvention),
      selectedCount: config.dataTypes.length + config.openFormats.length,
    },
    {
      number: 2,
      id: "documentation",
      title: {
        fr: "Documentation & métadonnées",
        en: "Documentation & Metadata",
      },
      complete:
        config.documentationItems.length > 0 &&
        Boolean(config.metadataStandard),
      selectedCount: config.documentationItems.length,
    },
    {
      number: 3,
      id: "storage",
      title: {
        fr: "Stockage & sauvegarde",
        en: "Storage & Backup",
      },
      complete:
        config.storageControls.length > 0 && Boolean(config.backupStrategy),
      selectedCount: config.storageControls.length,
    },
    {
      number: 4,
      id: "preservation",
      title: {
        fr: "Conservation & préservation long terme",
        en: "Preservation & Long-Term Retention",
      },
      complete:
        Boolean(config.retentionPeriod) &&
        config.preservationMeasures.length > 0,
      selectedCount: config.preservationMeasures.length,
    },
    {
      number: 5,
      id: "sharing",
      title: {
        fr: "Partage & réutilisation",
        en: "Sharing & Reuse",
      },
      complete:
        Boolean(config.accessLevel) &&
        Boolean(config.preregistrationPlatform) &&
        Boolean(config.dataRepository),
      selectedCount: 4,
    },
    {
      number: 6,
      id: "responsibilities",
      title: {
        fr: "Responsabilités & ressources",
        en: "Responsibilities & Resources",
      },
      complete:
        config.responsibilityItems.length > 0 &&
        config.resourceItems.length > 0,
      selectedCount:
        config.responsibilityItems.length + config.resourceItems.length,
    },
    {
      number: 7,
      id: "ethics",
      title: {
        fr: "Éthique & conformité légale",
        en: "Ethics & Legal Compliance",
      },
      complete: config.ethicsItems.length > 0,
      selectedCount: config.ethicsItems.length,
    },
  ];
}

function findOption<T extends { id: string }>(
  list: T[],
  id: string
): T | undefined {
  return list.find((item) => item.id === id);
}

function joinList(items: string[], locale: Locale): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  const conj = locale === "en" ? " and " : " et ";
  return `${items.slice(0, -1).join(", ")}${conj}${items[items.length - 1]}`;
}

export interface DmpDocumentSection {
  number: number;
  heading: string;
  paragraphs: string[];
  bullets: string[];
}

export interface StructuredDmpDocument {
  title: string;
  subtitle: string;
  metadataLines: Array<{ label: string; value: string }>;
  sections: DmpDocumentSection[];
  osfSummaryHeading: string;
  osfSummaryLines: string[];
  footerNote: string;
}

export function buildStructuredDmp(
  config: DmpConfig,
  lang: Locale
): StructuredDmpDocument {
  const isEn = lang === "en";
  const funder = findOption(FUNDER_OPTIONS, config.meta.funder);
  const projectTitle =
    config.meta.title.trim() ||
    (isEn ? "[Untitled Research Project]" : "[Projet de recherche sans titre]");
  const pi =
    config.meta.principalInvestigator.trim() ||
    (isEn ? "[Principal Investigator]" : "[Direction de recherche]");
  const institution =
    config.meta.institution.trim() ||
    (isEn ? "[Institution / Faculty]" : "[Établissement / Faculté]");
  const version = config.meta.version.trim() || "v1.0";
  const date = config.meta.date.trim() || new Date().toISOString().slice(0, 10);

  const metadataLines: Array<{ label: string; value: string }> = [
    { label: isEn ? "Project" : "Projet", value: projectTitle },
    {
      label: isEn ? "Principal Investigator" : "Direction de recherche",
      value: pi,
    },
    { label: isEn ? "Institution" : "Établissement", value: institution },
    {
      label: isEn ? "Funding / Framework" : "Cadre / Financement",
      value: funder ? funder.label[lang] : config.meta.funder,
    },
    { label: isEn ? "Version & Date" : "Version et date", value: `${version} — ${date}` },
  ];

  if (config.meta.orcidOrContact.trim()) {
    metadataLines.push({
      label: isEn ? "ORCID / Contact" : "ORCID / Contact",
      value: config.meta.orcidOrContact.trim(),
    });
  }

  // Section 1: Collection
  const selectedDataTypes = DATA_TYPE_OPTIONS.filter((o) =>
    config.dataTypes.includes(o.id)
  );
  const selectedFormats = OPEN_FORMAT_OPTIONS.filter((o) =>
    config.openFormats.includes(o.id)
  );
  const namingOpt = findOption(
    NAMING_CONVENTION_OPTIONS,
    config.namingConvention
  );

  const s1Paragraphs: string[] = [];
  if (selectedDataTypes.length > 0) {
    s1Paragraphs.push(
      isEn
        ? `This project will collect or assemble ${joinList(selectedDataTypes.map((o) => o.sentence.en), "en")}.`
        : `Ce projet recueille ou mobilise les types de données suivants : ${joinList(selectedDataTypes.map((o) => o.sentence.fr), "fr")}.`
    );
  }
  if (selectedFormats.length > 0) {
    s1Paragraphs.push(
      isEn
        ? `To maximize interoperability and long-term readability, data will be recorded or exported in open, sustainable formats: ${joinList(selectedFormats.map((o) => o.sentence.en), "en")}.`
        : `Afin d'assurer l'interopérabilité et la lisibilité à long terme, les données sont enregistrées ou converties dans des formats ouverts pérennes : ${joinList(selectedFormats.map((o) => o.sentence.fr), "fr")}.`
    );
  }
  const s1Bullets: string[] = [];
  if (namingOpt) s1Bullets.push(namingOpt.sentence[lang]);
  if (config.estimatedVolume.trim()) {
    s1Bullets.push(
      isEn
        ? `Estimated data volume: ${config.estimatedVolume.trim()}.`
        : `Volume de données estimé : ${config.estimatedVolume.trim()}.`
    );
  }
  if (config.collectionNotes.trim()) {
    s1Bullets.push(config.collectionNotes.trim());
  }

  // Section 2: Documentation & Metadata
  const selectedDocs = DOCUMENTATION_OPTIONS.filter((o) =>
    config.documentationItems.includes(o.id)
  );
  const metadataStd = findOption(
    METADATA_STANDARD_OPTIONS,
    config.metadataStandard
  );
  const s2Paragraphs: string[] = metadataStd ? [metadataStd.sentence[lang]] : [];
  const s2Bullets = selectedDocs.map((o) => o.sentence[lang]);
  if (config.documentationNotes.trim()) {
    s2Bullets.push(config.documentationNotes.trim());
  }

  // Section 3: Storage & Backup
  const selectedStorage = STORAGE_CONTROL_OPTIONS.filter((o) =>
    config.storageControls.includes(o.id)
  );
  const backupOpt = findOption(BACKUP_STRATEGY_OPTIONS, config.backupStrategy);
  const s3Paragraphs: string[] = backupOpt ? [backupOpt.sentence[lang]] : [];
  const s3Bullets = selectedStorage.map((o) => o.sentence[lang]);
  if (config.storageNotes.trim()) {
    s3Bullets.push(config.storageNotes.trim());
  }

  // Section 4: Preservation
  const retentionOpt = findOption(RETENTION_OPTIONS, config.retentionPeriod);
  const selectedPreservation = PRESERVATION_MEASURE_OPTIONS.filter((o) =>
    config.preservationMeasures.includes(o.id)
  );
  const s4Paragraphs: string[] = retentionOpt ? [retentionOpt.sentence[lang]] : [];
  const s4Bullets = selectedPreservation.map((o) => o.sentence[lang]);
  if (config.preservationNotes.trim()) {
    s4Bullets.push(config.preservationNotes.trim());
  }

  // Section 5: Sharing & Reuse
  const accessOpt = findOption(ACCESS_LEVEL_OPTIONS, config.accessLevel);
  const preregOpt = findOption(
    PREREGISTRATION_OPTIONS,
    config.preregistrationPlatform
  );
  const repoOpt = findOption(DATA_REPOSITORY_OPTIONS, config.dataRepository);
  const licenseOpt = findOption(LICENSE_OPTIONS, config.license);
  const embargoOpt = findOption(EMBARGO_OPTIONS, config.embargoPeriod);

  const s5Paragraphs: string[] = [];
  if (accessOpt) s5Paragraphs.push(accessOpt.sentence[lang]);
  const s5Bullets: string[] = [];
  if (preregOpt) {
    s5Bullets.push(
      (isEn ? "Preregistration: " : "Préenregistrement : ") +
        preregOpt.sentence[lang].replace(/\*\*/g, "")
    );
  }
  if (repoOpt) {
    s5Bullets.push(
      (isEn ? "Data deposit repository: " : "Dépôt de données pérenne : ") +
        repoOpt.sentence[lang].replace(/\*\*/g, "")
    );
  }
  if (licenseOpt) {
    s5Bullets.push(
      isEn
        ? `Reuse license / terms: ${licenseOpt.label.en}.`
        : `Licence / conditions de réutilisation : ${licenseOpt.label.fr}.`
    );
  }
  if (embargoOpt) {
    s5Bullets.push(
      isEn
        ? `Release timing / embargo: ${embargoOpt.label.en}.`
        : `Calendrier de diffusion / embargo : ${embargoOpt.label.fr}.`
    );
  }
  s5Bullets.push(
    isEn
      ? "Platform distinction: OSF Registries is used strictly for timestamped methodological preregistration (protocol, hypotheses, analysis plan, DMP snapshot), whereas long-term dataset archiving relies on a dedicated data repository (Borealis / Dataverse, FRDR, Zenodo, or certified institutional repository)."
      : "Séparation des rôles : OSF Registries est utilisé exclusivement pour le préenregistrement méthodologique horodaté (protocole, plan d'analyse, version figée du PGD), tandis que l'archivage pérenne des données s'appuie sur un dépôt de données dédié (Borealis / Dataverse, DFDR/FRDR, Zenodo ou dépôt institutionnel certifié)."
  );
  if (config.sharingNotes.trim()) {
    s5Bullets.push(config.sharingNotes.trim());
  }

  // Section 6: Responsibilities & Resources
  const selectedResp = RESPONSIBILITY_OPTIONS.filter((o) =>
    config.responsibilityItems.includes(o.id)
  );
  const selectedRes = RESOURCE_OPTIONS.filter((o) =>
    config.resourceItems.includes(o.id)
  );
  const s6Paragraphs: string[] = [
    isEn
      ? "Clear role allocation ensures continuity of data curation across the entire research lifecycle, from collection to long-term preservation."
      : "Une répartition explicite des rôles garantit la continuité de la gouvernance des données de la collecte jusqu'à l'archivage final.",
  ];
  const s6Bullets = [
    ...selectedResp.map((o) => o.sentence[lang]),
    ...selectedRes.map((o) => o.sentence[lang]),
  ];
  if (config.responsibilityNotes.trim()) {
    s6Bullets.push(config.responsibilityNotes.trim());
  }

  // Section 7: Ethics & Legal Compliance
  const selectedEthics = ETHICS_OPTIONS.filter((o) =>
    config.ethicsItems.includes(o.id)
  );
  const s7Paragraphs: string[] = [
    isEn
      ? "Ethical oversight, participant confidentiality, and institutional governance measures are built into every stage of data handling."
      : "La protection des participants, la confidentialité et la gouvernance institutionnelle encadrent chaque étape du traitement des données.",
  ];
  const s7Bullets = selectedEthics.map((o) => o.sentence[lang]);
  if (config.ethicsNotes.trim()) {
    s7Bullets.push(config.ethicsNotes.trim());
  }

  const sections: DmpDocumentSection[] = [
    {
      number: 1,
      heading: isEn ? "1. Data Collection" : "1. Collecte des données",
      paragraphs: s1Paragraphs,
      bullets: s1Bullets,
    },
    {
      number: 2,
      heading: isEn
        ? "2. Documentation & Metadata"
        : "2. Documentation & métadonnées",
      paragraphs: s2Paragraphs,
      bullets: s2Bullets,
    },
    {
      number: 3,
      heading: isEn ? "3. Storage & Backup" : "3. Stockage & sauvegarde",
      paragraphs: s3Paragraphs,
      bullets: s3Bullets,
    },
    {
      number: 4,
      heading: isEn
        ? "4. Preservation & Long-Term Retention"
        : "4. Conservation & préservation long terme",
      paragraphs: s4Paragraphs,
      bullets: s4Bullets,
    },
    {
      number: 5,
      heading: isEn ? "5. Sharing & Reuse" : "5. Partage & réutilisation",
      paragraphs: s5Paragraphs,
      bullets: s5Bullets,
    },
    {
      number: 6,
      heading: isEn
        ? "6. Responsibilities & Resources"
        : "6. Responsabilités & ressources",
      paragraphs: s6Paragraphs,
      bullets: s6Bullets,
    },
    {
      number: 7,
      heading: isEn
        ? "7. Ethics & Legal Compliance"
        : "7. Éthique & conformité légale",
      paragraphs: s7Paragraphs,
      bullets: s7Bullets,
    },
  ];

  // OSF Registries concise preregistration summary block
  const osfSummaryLines: string[] = [
    isEn
      ? `Study / Project: ${projectTitle} (${pi}, ${institution})`
      : `Étude / Projet : ${projectTitle} (${pi}, ${institution})`,
    isEn
      ? `DMP Version & Date: ${version} (${date}) — Framework: ${funder ? funder.label.en : config.meta.funder}`
      : `Version et date du PGD : ${version} (${date}) — Cadre : ${funder ? funder.label.fr : config.meta.funder}`,
    isEn
      ? `Data & Open Formats: ${selectedDataTypes.map((o) => o.label.en).join("; ") || "To be specified"} | Formats: ${selectedFormats.map((o) => o.label.en).join(", ") || "Open formats"}`
      : `Données et formats ouverts : ${selectedDataTypes.map((o) => o.label.fr).join(" ; ") || "À préciser"} | Formats : ${selectedFormats.map((o) => o.label.fr).join(", ") || "Formats ouverts"}`,
    isEn
      ? `Preregistration Platform: ${preregOpt ? preregOpt.label.en : "OSF Registries"} (timestamped protocol & DMP record only — not a data repository)`
      : `Plateforme de préenregistrement : ${preregOpt ? preregOpt.label.fr : "OSF Registries"} (préenregistrement horodaté du protocole et du PGD uniquement — distinct du dépôt de données)`,
    isEn
      ? `Target Data Repository & Access: ${repoOpt ? repoOpt.label.en : "Borealis"} | Access: ${accessOpt ? accessOpt.label.en : "Controlled"} | Retention: ${retentionOpt ? retentionOpt.label.en : "5 years"}`
      : `Dépôt de données cible et accès : ${repoOpt ? repoOpt.label.fr : "Borealis"} | Accès : ${accessOpt ? accessOpt.label.fr : "Contrôlé"} | Conservation : ${retentionOpt ? retentionOpt.label.fr : "5 ans"}`,
    isEn
      ? `Ethics & Safeguards: ${selectedEthics.map((o) => o.label.en).join("; ") || "REB / TCPS 2 and pseudonymization"}`
      : `Éthique et garde-fous : ${selectedEthics.map((o) => o.label.fr).join(" ; ") || "CER / EPTC 2 et pseudonymisation"}`,
  ];

  return {
    title: isEn
      ? `Data Management Plan (DMP) — ${projectTitle}`
      : `Plan de gestion des données (PGD) — ${projectTitle}`,
    subtitle: isEn
      ? "Aligned with Digital Research Alliance of Canada, Tri-Agency, and FRQ 7-section structure"
      : "Aligné sur la structure en 7 rubriques de l'Alliance de recherche numérique du Canada, des trois organismes et des FRQ",
    metadataLines,
    sections,
    osfSummaryHeading: isEn
      ? "OSF Registries — Preregistration Summary Block"
      : "OSF Registries — Bloc résumé de préenregistrement",
    osfSummaryLines,
    footerNote: isEn
      ? "Generated locally in the browser with Pollinea Académie (OT08) — living document to review at major project milestones."
      : "Généré localement dans le navigateur avec Pollinea Académie (OT08) — document évolutif à réviser aux jalons clés du projet.",
  };
}

/**
 * Generates the canonical Markdown DMP (used as the exact input for SHA-256 hashing).
 * When `sha256` is supplied, appends a verification integrity block at the end.
 */
export function generateDmpMarkdown(
  config: DmpConfig,
  lang: Locale,
  sha256?: string | null
): string {
  const doc = buildStructuredDmp(config, lang);
  const isEn = lang === "en";
  const lines: string[] = [
    `# ${doc.title}`,
    "",
    `> ${doc.subtitle}`,
    "",
    isEn ? "## Project Identification" : "## Identification du projet",
    "",
    ...doc.metadataLines.map((m) => `- **${m.label}${isEn ? ":" : " :"}** ${m.value}`),
    "",
  ];

  for (const section of doc.sections) {
    lines.push(`## ${section.heading}`, "");
    for (const p of section.paragraphs) {
      lines.push(p, "");
    }
    for (const b of section.bullets) {
      lines.push(`- ${b}`);
    }
    if (section.bullets.length > 0) {
      lines.push("");
    }
  }

  lines.push("---", "", `## ${doc.osfSummaryHeading}`, "");
  for (const l of doc.osfSummaryLines) {
    lines.push(`- ${l}`);
  }
  lines.push("");

  if (sha256) {
    lines.push(
      "---",
      "",
      isEn ? "### Archival Integrity Fingerprint" : "### Empreinte d'intégrité et d'archivage",
      "",
      `- **SHA-256 (canonical DMP Markdown):** \`${sha256}\``,
      `- ${doc.footerNote}`,
      ""
    );
  }

  return lines.join("\n");
}

/**
 * Generates a concise copy-paste block specifically tailored for OSF Registries preregistration forms.
 */
export function generateOsfRegistriesSummary(
  config: DmpConfig,
  lang: Locale,
  sha256?: string | null
): string {
  const doc = buildStructuredDmp(config, lang);
  const isEn = lang === "en";
  const lines: string[] = [
    `### ${doc.osfSummaryHeading}`,
    "",
    ...doc.osfSummaryLines.map((l) => `- ${l}`),
  ];

  if (sha256) {
    lines.push(
      `- ${
        isEn
          ? `Full DMP SHA-256 checksum: ${sha256}`
          : `Empreinte SHA-256 du PGD complet : ${sha256}`
      }`
    );
  }

  lines.push(
    "",
    isEn
      ? "_Note: OSF Registries serves as the timestamped preregistration record for this protocol and DMP. Long-term dataset preservation and controlled/open sharing are hosted in the designated data repository (Borealis / Dataverse, FRDR, Zenodo, or institutional repository)._"
      : "_Note : OSF Registries sert d'enregistrement horodaté de préenregistrement pour ce protocole et ce PGD. La préservation et le partage (ouvert ou contrôlé) des données reposent sur le dépôt de données dédié indiqué ci-dessus (Borealis / Dataverse, DFDR/FRDR, Zenodo ou dépôt institutionnel)._"
  );

  return lines.join("\n");
}

/**
 * Computes a real browser-native SHA-256 hex digest using Web Crypto API.
 */
export async function computeDmpSha256(canonicalText: string): Promise<string> {
  const data = new TextEncoder().encode(canonicalText);
  if (typeof globalThis !== "undefined" && globalThis.crypto?.subtle) {
    const hashBuffer = await globalThis.crypto.subtle.digest("SHA-256", data);
    const bytes = new Uint8Array(hashBuffer);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  throw new Error("Web Crypto API (crypto.subtle) is unavailable in this context.");
}

// ============================================================================
// JSON Config Export / Re-Import
// ============================================================================

export function serializeDmpConfigJson(config: DmpConfig): string {
  return JSON.stringify(config, null, 2);
}

export function parseDmpConfigJson(
  raw: string
): { ok: true; config: DmpConfig } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<DmpConfig>;
    if (!parsed || typeof parsed !== "object") {
      return { ok: false, error: "Invalid JSON root object." };
    }
    const base = createDefaultDmpConfig(
      parsed.preset === "qualitative" ||
        parsed.preset === "quantitative" ||
        parsed.preset === "mixed"
        ? parsed.preset
        : "mixed",
      "fr"
    );

    const meta: Partial<DmpProjectMeta> =
      parsed.meta && typeof parsed.meta === "object"
        ? (parsed.meta as Partial<DmpProjectMeta>)
        : {};

    const asString = (val: unknown, fallback: string) =>
      typeof val === "string" ? val : fallback;
    const asStringArray = (val: unknown, fallback: string[]) =>
      Array.isArray(val)
        ? val.filter((v): v is string => typeof v === "string")
        : fallback;

    const validFunder = FUNDER_OPTIONS.some((o) => o.id === meta.funder)
      ? (meta.funder as FunderContext)
      : base.meta.funder;
    const validRetention = RETENTION_OPTIONS.some(
      (o) => o.id === parsed.retentionPeriod
    )
      ? (parsed.retentionPeriod as RetentionPeriodId)
      : base.retentionPeriod;
    const validAccess = ACCESS_LEVEL_OPTIONS.some(
      (o) => o.id === parsed.accessLevel
    )
      ? (parsed.accessLevel as AccessLevel)
      : base.accessLevel;
    const validPrereg = PREREGISTRATION_OPTIONS.some(
      (o) => o.id === parsed.preregistrationPlatform
    )
      ? (parsed.preregistrationPlatform as PreregistrationPlatform)
      : base.preregistrationPlatform;
    const validRepo = DATA_REPOSITORY_OPTIONS.some(
      (o) => o.id === parsed.dataRepository
    )
      ? (parsed.dataRepository as DataRepositoryId)
      : base.dataRepository;
    const validLicense = LICENSE_OPTIONS.some((o) => o.id === parsed.license)
      ? (parsed.license as LicenseId)
      : base.license;
    const validEmbargo = EMBARGO_OPTIONS.some(
      (o) => o.id === parsed.embargoPeriod
    )
      ? (parsed.embargoPeriod as EmbargoPeriodId)
      : base.embargoPeriod;

    const merged: DmpConfig = {
      schemaVersion: 1,
      preset: base.preset,
      meta: {
        title: asString(meta.title, base.meta.title),
        principalInvestigator: asString(
          meta.principalInvestigator,
          base.meta.principalInvestigator
        ),
        institution: asString(meta.institution, base.meta.institution),
        funder: validFunder,
        version: asString(meta.version, base.meta.version),
        date: asString(meta.date, base.meta.date),
        orcidOrContact: asString(meta.orcidOrContact, base.meta.orcidOrContact),
      },
      dataTypes: asStringArray(parsed.dataTypes, base.dataTypes),
      openFormats: asStringArray(parsed.openFormats, base.openFormats),
      namingConvention: asString(parsed.namingConvention, base.namingConvention),
      estimatedVolume: asString(parsed.estimatedVolume, base.estimatedVolume),
      collectionNotes: asString(parsed.collectionNotes, ""),
      documentationItems: asStringArray(
        parsed.documentationItems,
        base.documentationItems
      ),
      metadataStandard: asString(parsed.metadataStandard, base.metadataStandard),
      documentationNotes: asString(parsed.documentationNotes, ""),
      storageControls: asStringArray(
        parsed.storageControls,
        base.storageControls
      ),
      backupStrategy: asString(parsed.backupStrategy, base.backupStrategy),
      storageNotes: asString(parsed.storageNotes, ""),
      retentionPeriod: validRetention,
      preservationMeasures: asStringArray(
        parsed.preservationMeasures,
        base.preservationMeasures
      ),
      preservationNotes: asString(parsed.preservationNotes, ""),
      accessLevel: validAccess,
      preregistrationPlatform: validPrereg,
      dataRepository: validRepo,
      license: validLicense,
      embargoPeriod: validEmbargo,
      sharingNotes: asString(parsed.sharingNotes, ""),
      responsibilityItems: asStringArray(
        parsed.responsibilityItems,
        base.responsibilityItems
      ),
      resourceItems: asStringArray(parsed.resourceItems, base.resourceItems),
      responsibilityNotes: asString(parsed.responsibilityNotes, ""),
      ethicsItems: asStringArray(parsed.ethicsItems, base.ethicsItems),
      ethicsNotes: asString(parsed.ethicsNotes, ""),
    };

    return { ok: true, config: merged };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to parse JSON.",
    };
  }
}

// ============================================================================
// Pure TypeScript Zero-Dependency OOXML (.docx) Generator (Store-Method ZIP)
// ============================================================================

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(raw: string): string {
  // Strip invalid XML 1.0 control characters before escaping entities
  const cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
  return cleaned
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getDosDateTime(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);

  const dosTime = (hours << 11) | (minutes << 5) | seconds;
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;
  return { dosTime, dosDate };
}

interface ZipEntryInput {
  name: string;
  content: Uint8Array;
}

/**
 * Builds a standards-compliant uncompressed (STORE method = 0) ZIP archive in pure TypeScript.
 */
function buildStoreZip(entries: ZipEntryInput[]): Uint8Array {
  const encoder = new TextEncoder();
  const { dosTime, dosDate } = getDosDateTime(new Date());

  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.content;
    const checksum = crc32(data);

    // Local File Header (30 bytes + filename)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true); // Local file header signature
    lv.setUint16(4, 20, true); // Version needed to extract (2.0)
    lv.setUint16(6, 0x0800, true); // General purpose bit flag (UTF-8)
    lv.setUint16(8, 0, true); // Compression method: 0 = STORE
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, data.length, true); // Compressed size
    lv.setUint32(22, data.length, true); // Uncompressed size
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true); // Extra field length
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    // Central Directory File Header (46 bytes + filename)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true); // Central file header signature
    cv.setUint16(4, 20, true); // Version made by
    cv.setUint16(6, 20, true); // Version needed
    cv.setUint16(8, 0x0800, true); // UTF-8 flag
    cv.setUint16(10, 0, true); // Compression method: STORE
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true); // Extra length
    cv.setUint16(32, 0, true); // Comment length
    cv.setUint16(34, 0, true); // Disk number start
    cv.setUint16(36, 0, true); // Internal file attributes
    cv.setUint32(38, 0, true); // External file attributes
    cv.setUint32(42, offset, true); // Relative offset of local header
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralDirectorySize = centralParts.reduce(
    (sum, part) => sum + part.length,
    0
  );

  // End of Central Directory Record (22 bytes)
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); // EOCD signature
  ev.setUint16(4, 0, true); // Disk number
  ev.setUint16(6, 0, true); // Disk with central dir
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralDirectorySize, true);
  ev.setUint32(16, offset, true); // Offset of start of central directory
  ev.setUint16(20, 0, true); // ZIP file comment length

  const totalSize = offset + centralDirectorySize + eocd.length;
  const output = new Uint8Array(totalSize);
  let cursor = 0;

  for (const part of localParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  output.set(eocd, cursor);

  return output;
}

function wParagraph(
  text: string,
  options?: {
    bold?: boolean;
    italic?: boolean;
    sizeHalfPt?: number;
    colorHex?: string;
    spaceBefore?: number;
    spaceAfter?: number;
    indentLeft?: number;
    font?: string;
    bottomBorderHex?: string;
  }
): string {
  const font = options?.font ?? "Calibri";
  const size = options?.sizeHalfPt ?? 22; // 11pt
  const color = options?.colorHex ?? "1C1917";
  const spaceBefore = options?.spaceBefore ?? 0;
  const spaceAfter = options?.spaceAfter ?? 120;

  const pPrParts: string[] = [
    `<w:spacing w:before="${spaceBefore}" w:after="${spaceAfter}" w:line="276" w:lineRule="auto"/>`,
  ];
  if (options?.indentLeft) {
    pPrParts.push(`<w:ind w:left="${options.indentLeft}"/>`);
  }
  if (options?.bottomBorderHex) {
    pPrParts.push(
      `<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="4" w:color="${options.bottomBorderHex}"/></w:pBdr>`
    );
  }

  const rPrParts: string[] = [
    `<w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>`,
    `<w:sz w:val="${size}"/>`,
    `<w:szCs w:val="${size}"/>`,
    `<w:color w:val="${color}"/>`,
  ];
  if (options?.bold) rPrParts.push("<w:b/>");
  if (options?.italic) rPrParts.push("<w:i/>");

  return `<w:p><w:pPr>${pPrParts.join("")}</w:pPr><w:r><w:rPr>${rPrParts.join("")}</w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

function wLabelValueParagraph(label: string, value: string, isEn: boolean): string {
  const sep = isEn ? ": " : " : ";
  return (
    `<w:p>` +
    `<w:pPr><w:spacing w:before="40" w:after="60" w:line="260" w:lineRule="auto"/></w:pPr>` +
    `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:b/><w:sz w:val="21"/><w:color w:val="1C1917"/></w:rPr><w:t xml:space="preserve">${escapeXml(label + sep)}</w:t></w:r>` +
    `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="21"/><w:color w:val="44403C"/></w:rPr><w:t xml:space="preserve">${escapeXml(value)}</w:t></w:r>` +
    `</w:p>`
  );
}

/**
 * Generates a valid, self-contained OOXML .docx binary (Uint8Array) directly in the browser.
 * Opens cleanly in Microsoft Word, LibreOffice Writer, and Google Docs with zero npm dependencies.
 */
export function buildDmpDocxBytes(
  config: DmpConfig,
  lang: Locale,
  sha256?: string | null
): Uint8Array {
  const doc = buildStructuredDmp(config, lang);
  const isEn = lang === "en";

  const bodyParts: string[] = [
    wParagraph(doc.title, {
      bold: true,
      sizeHalfPt: 34, // 17pt
      colorHex: "1C1917",
      spaceBefore: 0,
      spaceAfter: 80,
      font: "Georgia",
    }),
    wParagraph(doc.subtitle, {
      italic: true,
      sizeHalfPt: 20, // 10pt
      colorHex: "57534E",
      spaceBefore: 0,
      spaceAfter: 200,
      bottomBorderHex: "C2410C",
    }),
    wParagraph(isEn ? "Project Identification" : "Identification du projet", {
      bold: true,
      sizeHalfPt: 25,
      colorHex: "9A3412",
      spaceBefore: 160,
      spaceAfter: 100,
      font: "Georgia",
    }),
    ...doc.metadataLines.map((m) => wLabelValueParagraph(m.label, m.value, isEn)),
  ];

  for (const section of doc.sections) {
    bodyParts.push(
      wParagraph(section.heading, {
        bold: true,
        sizeHalfPt: 26, // 13pt
        colorHex: "1C1917",
        spaceBefore: 240,
        spaceAfter: 100,
        font: "Georgia",
        bottomBorderHex: "D6D3D1",
      })
    );
    for (const p of section.paragraphs) {
      bodyParts.push(
        wParagraph(p, {
          sizeHalfPt: 22,
          colorHex: "292524",
          spaceAfter: 110,
        })
      );
    }
    for (const b of section.bullets) {
      bodyParts.push(
        wParagraph(`•  ${b}`, {
          sizeHalfPt: 21,
          colorHex: "292524",
          spaceAfter: 80,
          indentLeft: 320,
        })
      );
    }
  }

  // OSF Registries preregistration block
  bodyParts.push(
    wParagraph(doc.osfSummaryHeading, {
      bold: true,
      sizeHalfPt: 25,
      colorHex: "1E40AF",
      spaceBefore: 280,
      spaceAfter: 100,
      font: "Georgia",
      bottomBorderHex: "BFDBFE",
    })
  );
  for (const line of doc.osfSummaryLines) {
    bodyParts.push(
      wParagraph(`•  ${line}`, {
        sizeHalfPt: 20,
        colorHex: "1C1917",
        spaceAfter: 70,
        indentLeft: 320,
      })
    );
  }

  // SHA-256 fingerprint & footer
  if (sha256) {
    bodyParts.push(
      wParagraph(
        isEn
          ? "Archival Integrity Fingerprint (SHA-256)"
          : "Empreinte d'intégrité et d'archivage (SHA-256)",
        {
          bold: true,
          sizeHalfPt: 22,
          colorHex: "1C1917",
          spaceBefore: 240,
          spaceAfter: 60,
          font: "Georgia",
        }
      ),
      wParagraph(`SHA-256: ${sha256}`, {
        sizeHalfPt: 18,
        colorHex: "44403C",
        spaceAfter: 80,
        font: "Courier New",
      })
    );
  }

  bodyParts.push(
    wParagraph(doc.footerNote, {
      italic: true,
      sizeHalfPt: 18,
      colorHex: "78716C",
      spaceBefore: 160,
      spaceAfter: 0,
    })
  );

  const contentTypesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `</Types>`;

  const relsXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
    `</Relationships>`;

  const documentXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:body>` +
    bodyParts.join("") +
    `<w:sectPr>` +
    `<w:pgSz w:w="12240" w:h="15840"/>` +
    `<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>` +
    `</w:sectPr>` +
    `</w:body>` +
    `</w:document>`;

  const encoder = new TextEncoder();
  return buildStoreZip([
    { name: "[Content_Types].xml", content: encoder.encode(contentTypesXml) },
    { name: "_rels/.rels", content: encoder.encode(relsXml) },
    { name: "word/document.xml", content: encoder.encode(documentXml) },
  ]);
}
