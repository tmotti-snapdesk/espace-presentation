export interface RapportVisite {
  id: string;
  date: string;
  prospect: string;
  activity: string;
  workstations: string;
  feedback: string;
  outcome: string;
  // Visites remontées automatiquement depuis le Google Sheet des BizDev et
  // reformulées par Gemini restent "pending" tant qu'un admin ne les a pas
  // validées : elles ne doivent jamais s'afficher sur le rapport public.
  status?: "pending" | "published";
  rawNotes?: string;
}

export interface SimilarEspace {
  id: string;
  name: string;
  url: string;
  price: string;
  workstations: string;
  description: string;
  image: string;
  // Champs de comparaison (étude de marché), absents des anciens rapports.
  location?: string;
  surface?: string;
  pricePerWorkstation?: string;
  pricePerSqmYear?: string; // € / m² / an, saisi en chiffres (sert au calcul de la médiane)
  availability?: string; // date ou texte libre, ex. « Immédiate », « 2027-01-01 »
}

/** Fichier PDF déposé dans Vercel Blob. */
export interface RapportPdf {
  url: string;
  name: string;
  uploadedAt: string;
}

/** Lien libre ajouté par un BizDev (affiché comme bouton en tête du rapport). */
export interface RapportLink {
  id: string;
  label: string;
  url: string;
}

/**
 * Étude de marché : les offres comparables sont dans `similarEspaces` ; ici on
 * stocke les caractéristiques de l'espace du propriétaire (pour la ligne
 * « Votre espace » du tableau comparatif) et un commentaire facultatif.
 */
export interface MarketStudyOwnAsset {
  workstations: string;
  surface: string;
  price: string;
  pricePerWorkstation: string;
  pricePerSqmYear: string;
  availability: string;
}

export interface RapportMarketStudy {
  ownAsset: MarketStudyOwnAsset;
  comment: string;
  /** Nom du secteur, ex. « Paris 3e – 4e ». */
  sectorName: string;
  /** Nombre d'offres disponibles sur le secteur. */
  sectorOfferCount: string;
  /** Médiane €/m²/an saisie à la main ; vide = calculée à partir des offres. */
  medianOverride: string;
}

export function emptyMarketStudy(): RapportMarketStudy {
  return {
    ownAsset: {
      workstations: "",
      surface: "",
      price: "",
      pricePerWorkstation: "",
      pricePerSqmYear: "",
      availability: "",
    },
    comment: "",
    sectorName: "",
    sectorOfferCount: "",
    medianOverride: "",
  };
}

/** Lit un nombre saisi librement (« 1 250,5 € » → 1250.5). Renvoie null si illisible. */
export function parseAmount(value: string | undefined | null): number | null {
  if (!value) return null;
  const cleaned = value.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
  const match = cleaned.match(/-?\d+(\.\d+)?/);
  if (!match) return null;
  const n = parseFloat(match[0]);
  return Number.isFinite(n) ? n : null;
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function formatPricePerSqm(value: number): string {
  return `${Math.round(value).toLocaleString("fr-FR")} €/m²/an`;
}

/** Affiche une disponibilité : une date AAAA-MM-JJ devient « 1 janvier 2027 », le reste tel quel. */
export function formatAvailability(value: string | undefined): string {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const d = new Date(value + "T00:00:00");
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
    }
  }
  return value;
}

/**
 * Vidéo d'un mois : soit un fichier déposé dans Vercel Blob (MP4/MOV), soit
 * un lien YouTube, Vimeo, Loom ou Google Drive (voir getVideoEmbed).
 */
export interface RapportVideo {
  id: string;
  title: string;
  url: string;
}

export type VideoEmbed =
  | { kind: "iframe"; src: string }
  | { kind: "file"; src: string }
  | { kind: "link"; src: string };

/** Transforme l'URL saisie en lecteur intégrable. */
export function getVideoEmbed(rawUrl: string): VideoEmbed | null {
  const url = rawUrl.trim();
  if (!/^https?:\/\//i.test(url)) return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^www\.|^m\./, "");

  if (host === "youtu.be") {
    const id = u.pathname.slice(1).split("/")[0];
    if (id) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}?rel=0` };
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const id =
      u.searchParams.get("v") ||
      u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/)?.[1];
    if (id) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}?rel=0` };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = u.pathname.match(/(\d{6,})/)?.[1];
    if (id) return { kind: "iframe", src: `https://player.vimeo.com/video/${id}` };
  }
  if (host === "loom.com") {
    const id = u.pathname.match(/^\/(?:share|embed)\/([a-zA-Z0-9]+)/)?.[1];
    if (id) return { kind: "iframe", src: `https://www.loom.com/embed/${id}` };
  }
  if (host === "drive.google.com") {
    const id = u.pathname.match(/\/file\/d\/([^/]+)/)?.[1] || u.searchParams.get("id");
    if (id) return { kind: "iframe", src: `https://drive.google.com/file/d/${id}/preview` };
  }
  if (/\.(mp4|mov|webm|m4v)$/i.test(u.pathname) || host.endsWith(".blob.vercel-storage.com")) {
    return { kind: "file", src: url };
  }
  return { kind: "link", src: url };
}

export interface RapportDistribution {
  bureauxLocaux: boolean;
  ubiq: boolean;
  spliit: boolean;
  flashoffice: boolean;
  placeImmobilier: boolean;
}

export interface RapportMonthData {
  month: string;

  monthlyBudget: string;
  matchingFormsCount: number;
  preselectionCount: number;
  brokersListingActive: boolean;
  brokersListingCount: number;
  /**
   * Présentation mensuelle de l'espace à la base de contacts Snapdesk.
   * Absent des mois saisis avant l'ajout : traité comme désactivé, pour ne
   * rien changer à l'affichage des mois passés.
   */
  contactBaseActive?: boolean;
  contactBaseCount?: number;
  distribution: RapportDistribution;
  otherMarketingActions: string[];

  prospectionActions: string[];
  upcomingActions: string[];

  /** Vidéos du mois, affichées au-dessus des actions menées. Absent des anciens mois. */
  videos?: RapportVideo[];

  visites: RapportVisite[];
}

export const DEFAULT_CONTACT_BASE_COUNT = 15000;

export interface RapportData {
  espaceSlug: string;
  espaceName: string;
  espaceAddress: string;
  marketingStartDate: string;
  ownerName: string;
  intro: string;

  anonymizeVisitProspects: boolean;
  recommendations: string[];
  similarEspaces: SimilarEspace[];

  presentationUrl: string;
  // Optionnels : absents des rapports créés avant leur ajout.
  extraLinks?: RapportLink[];
  /**
   * Ancienne étude de marché (tableau comparatif + offres dans
   * `similarEspaces`). N'est plus affichée ni éditée : conservée telle quelle
   * dans les données, remplacée par le PDF `marketStudyPdf`.
   */
  marketStudy?: RapportMarketStudy;
  /** État du marché : un seul PDF pour l'espace, commun à tous les mois. */
  marketStudyPdf?: RapportPdf | null;

  hiddenSections: string[];

  /**
   * Photos du carrousel du hero, dans l'ordre choisi, parmi les photos de la
   * page espace. Absent = toutes les photos de l'espace ; [] = pas de carrousel.
   */
  heroPhotos?: string[];

  createdAt: string;
  updatedAt: string;

  months: RapportMonthData[];
}

export interface RapportMonthFormData {
  month: string;

  monthlyBudget: string;
  matchingFormsCount: string;
  preselectionCount: string;
  brokersListingActive: boolean;
  brokersListingCount: string;
  contactBaseActive: boolean;
  contactBaseCount: string;
  distribution: RapportDistribution;
  otherMarketingActions: string;

  prospectionActions: string;
  upcomingActions: string;

  videos: RapportVideo[];

  visites: RapportVisite[];
}

export interface RapportFormData {
  ownerName: string;
  espaceAddress: string;
  marketingStartDate: string;
  intro: string;

  anonymizeVisitProspects: boolean;
  recommendations: string;

  presentationUrl: string;
  extraLinks: RapportLink[];
  marketStudyPdf: RapportPdf | null;

  hiddenSections: string[];

  heroPhotos: string[];

  months: RapportMonthFormData[];
}

export const DISTRIBUTION_LABELS: Record<keyof RapportDistribution, string> = {
  bureauxLocaux: "Bureaux Locaux",
  ubiq: "Ubiq",
  spliit: "Spliit",
  flashoffice: "Flashoffice",
  placeImmobilier: "La Place de l'Immobilier",
};

export function emptyDistribution(): RapportDistribution {
  return {
    bureauxLocaux: false,
    ubiq: false,
    spliit: false,
    flashoffice: false,
    placeImmobilier: false,
  };
}

export function emptyRapportMonth(month: string): RapportMonthData {
  return {
    month,
    monthlyBudget: "",
    matchingFormsCount: 0,
    preselectionCount: 0,
    brokersListingActive: true,
    brokersListingCount: 450,
    contactBaseActive: true,
    contactBaseCount: DEFAULT_CONTACT_BASE_COUNT,
    distribution: emptyDistribution(),
    otherMarketingActions: [],
    prospectionActions: [],
    upcomingActions: [],
    videos: [],
    visites: [],
  };
}

export function findRapportMonth(
  rapport: Pick<RapportData, "months">,
  month: string
): RapportMonthData | null {
  return rapport.months.find((m) => m.month === month) || null;
}

export function sortMonthsDesc(months: RapportMonthData[]): RapportMonthData[] {
  return [...months].sort((a, b) => b.month.localeCompare(a.month));
}

/** Visites les plus récentes en premier ; une visite sans date passe en dernier. */
export function sortVisitesDesc(visites: RapportVisite[]): RapportVisite[] {
  return [...visites].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export function formatMonthLabel(month: string): string {
  if (!/^\d{4}-\d{2}$/.test(month)) return month;
  const [year, monthNum] = month.split("-");
  const date = new Date(parseInt(year), parseInt(monthNum) - 1, 1);
  return date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

export function formatLongDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function splitLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-•\s]+/, "").trim())
    .filter(Boolean);
}

export function joinLines(items: string[]): string {
  return items.join("\n");
}
