import { list, put, del } from "@vercel/blob";
import fs from "fs";
import path from "path";
import { JSON_BLOB_CACHE_MAX_AGE } from "@/lib/blobCache";
import {
  RapportData,
  RapportMonthData,
  RapportDistribution,
  RapportVisite,
  SimilarEspace,
  RapportLink,
  RapportMarketStudy,
  RapportPdf,
  RapportVideo,
  DEFAULT_CONTACT_BASE_COUNT,
  emptyDistribution,
  emptyMarketStudy,
  sortMonthsDesc,
  sortVisitesDesc,
} from "@/types/rapport";
import { getAllEspaces, resolveEspaceBySlug } from "@/lib/espaces";
import { espaceGalleryPhotos } from "@/types/espace";

const DATA_DIR = path.join(process.cwd(), "data", "rapports");

/** Normalizes a raw request body into a `RapportMonthData` entry. */
export function normalizeRapportMonth(body: Record<string, unknown>): RapportMonthData {
  const distributionBody =
    (body.distribution as Partial<RapportDistribution>) || {};
  return {
    month: String(body.month || ""),
    monthlyBudget: (body.monthlyBudget as string) || "",
    matchingFormsCount: parseInt(String(body.matchingFormsCount ?? "0")) || 0,
    preselectionCount: parseInt(String(body.preselectionCount ?? "0")) || 0,
    brokersListingActive: Boolean(body.brokersListingActive),
    brokersListingCount: parseInt(String(body.brokersListingCount ?? "450")) || 450,
    contactBaseActive: Boolean(body.contactBaseActive),
    contactBaseCount:
      parseInt(String(body.contactBaseCount ?? DEFAULT_CONTACT_BASE_COUNT).replace(/\s/g, "")) ||
      DEFAULT_CONTACT_BASE_COUNT,
    distribution: { ...emptyDistribution(), ...distributionBody },
    otherMarketingActions: Array.isArray(body.otherMarketingActions)
      ? (body.otherMarketingActions as string[]).filter(Boolean)
      : [],
    prospectionActions: Array.isArray(body.prospectionActions)
      ? (body.prospectionActions as string[]).filter(Boolean)
      : [],
    upcomingActions: Array.isArray(body.upcomingActions)
      ? (body.upcomingActions as string[]).filter(Boolean)
      : [],
    videos: normalizeVideos(body.videos),
    visites: Array.isArray(body.visites) ? (body.visites as RapportVisite[]) : [],
  };
}

/** Vidéos : on ne garde que celles qui ont une URL http(s). */
function normalizeVideos(value: unknown): RapportVideo[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v: Record<string, unknown>) => ({
      id: str(v?.id) || `vid-${Math.random().toString(36).slice(2, 9)}`,
      title: str(v?.title),
      url: str(v?.url),
    }))
    .filter((v) => /^https?:\/\//i.test(v.url));
}

/**
 * Photos du hero : absent du corps = on conserve l'existant (qui peut être
 * absent = photos de l'espace par défaut) ; null = retour au défaut.
 */
function normalizeHeroPhotos(value: unknown, existing?: string[]): string[] | undefined {
  // null explicite = retour au choix par défaut (toutes les photos de l'espace).
  if (value === null) return undefined;
  if (!Array.isArray(value)) return existing;
  return value.filter(
    (p): p is string => typeof p === "string" && (/^https:\/\//.test(p) || p.startsWith("/"))
  );
}

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Liens libres : on ne garde que ceux qui ont une URL (le nom par défaut est
 * « Lien »). Si le corps ne contient pas le champ, on conserve l'existant.
 */
function normalizeLinks(value: unknown, existing?: RapportLink[]): RapportLink[] {
  if (!Array.isArray(value)) return existing || [];
  return value
    .map((l: Record<string, unknown>) => ({
      id: str(l?.id) || `lnk-${Math.random().toString(36).slice(2, 9)}`,
      label: str(l?.label) || "Lien",
      url: str(l?.url),
    }))
    .filter((l) => l.url);
}

/** Étude de marché : si le corps ne contient pas le champ, on conserve l'existant. */
function normalizeMarketStudy(
  value: unknown,
  existing?: RapportMarketStudy
): RapportMarketStudy {
  if (!value || typeof value !== "object") return existing || emptyMarketStudy();
  const v = value as Record<string, unknown> & { ownAsset?: Record<string, unknown> };
  const own = v.ownAsset || {};
  return {
    ownAsset: {
      workstations: str(own.workstations),
      surface: str(own.surface),
      price: str(own.price),
      pricePerWorkstation: str(own.pricePerWorkstation),
      pricePerSqmYear: str(own.pricePerSqmYear),
      availability: str(own.availability),
    },
    comment: typeof v.comment === "string" ? v.comment.trim() : "",
    sectorName: str(v.sectorName),
    sectorOfferCount: str(v.sectorOfferCount),
    medianOverride: str(v.medianOverride),
  };
}

/**
 * PDF de l'état du marché : `null` explicite = retiré ; champ absent = on
 * conserve l'existant.
 */
function normalizePdf(value: unknown, existing?: RapportPdf | null): RapportPdf | null {
  if (value === undefined) return existing ?? null;
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const url = str(v.url);
  if (!/^https:\/\//.test(url)) return null;
  return {
    url,
    name: str(v.name) || "etude-de-marche.pdf",
    uploadedAt: str(v.uploadedAt) || new Date().toISOString(),
  };
}

/** Normalizes a raw request body into the general (non-monthly) rapport fields. */
export function normalizeRapportGeneral(
  body: Record<string, unknown>,
  espaceSlug: string,
  existing: RapportData | null
): Omit<RapportData, "months"> {
  const now = new Date().toISOString();
  return {
    espaceSlug,
    espaceName: (body.espaceName as string) || existing?.espaceName || "",
    espaceAddress: (body.espaceAddress as string) ?? existing?.espaceAddress ?? "",
    marketingStartDate:
      (body.marketingStartDate as string) ?? existing?.marketingStartDate ?? "",
    ownerName: (body.ownerName as string) ?? existing?.ownerName ?? "",
    intro: (body.intro as string) ?? existing?.intro ?? "",
    anonymizeVisitProspects: Boolean(body.anonymizeVisitProspects),
    recommendations: Array.isArray(body.recommendations)
      ? (body.recommendations as string[]).filter(Boolean)
      : [],
    // Ancienne étude de marché : plus éditée, on conserve l'existant si le
    // formulaire ne l'envoie pas.
    similarEspaces: Array.isArray(body.similarEspaces)
      ? (body.similarEspaces as SimilarEspace[])
      : existing?.similarEspaces || [],
    presentationUrl: (body.presentationUrl as string) || "",
    extraLinks: normalizeLinks(body.extraLinks, existing?.extraLinks),
    marketStudy: normalizeMarketStudy(body.marketStudy, existing?.marketStudy),
    marketStudyPdf: normalizePdf(body.marketStudyPdf, existing?.marketStudyPdf),
    hiddenSections: Array.isArray(body.hiddenSections)
      ? (body.hiddenSections as string[]).filter((s): s is string => typeof s === "string")
      : [],
    heroPhotos: normalizeHeroPhotos(body.heroPhotos, existing?.heroPhotos),
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

export function rapportBlobPath(espaceSlug: string): string {
  return `rapports/${espaceSlug}.json`;
}

/**
 * Shape of a rapport before the "un seul rapport par espace" migration: one
 * file per espace *per month*, stored as `rapports/{slug}-{month}.json`.
 */
interface LegacyRapportData {
  espaceSlug: string;
  espaceName: string;
  espaceAddress: string;
  marketingStartDate: string;
  month: string;
  ownerName: string;
  intro: string;
  monthlyBudget: string;
  targetedEmailingCount: number;
  matchingFormsCount: number;
  preselectionCount: number;
  brokersListingActive: boolean;
  brokersListingCount: number;
  distribution: RapportDistribution;
  otherMarketingActions: string[];
  prospectionActions: string[];
  upcomingActions: string[];
  anonymizeVisitProspects: boolean;
  visites: RapportVisite[];
  recommendations: string[];
  similarEspaces: SimilarEspace[];
  presentationUrl: string;
  hiddenSections: string[];
  createdAt: string;
  updatedAt: string;
}

function isLegacyRapport(data: unknown): data is LegacyRapportData {
  return !!data && typeof data === "object" && !Array.isArray((data as { months?: unknown }).months);
}

/**
 * Merges the old one-file-per-month rapports of an espace into the new
 * single-report shape (general info + one `RapportMonthData` per month).
 * Nothing is dropped: every legacy field lands either in the general info
 * (taken from the most recent month) or inside its month's entry.
 */
function mergeLegacyRapports(legacy: LegacyRapportData[]): RapportData {
  const sorted = [...legacy].sort((a, b) => b.month.localeCompare(a.month));
  const latest = sorted[0];
  const earliestCreatedAt = legacy
    .map((r) => r.createdAt)
    .filter(Boolean)
    .sort()[0];

  const months: RapportMonthData[] = sorted.map((r) => ({
    month: r.month,
    monthlyBudget: r.monthlyBudget,
    matchingFormsCount: r.matchingFormsCount,
    preselectionCount: r.preselectionCount,
    brokersListingActive: r.brokersListingActive,
    brokersListingCount: r.brokersListingCount,
    distribution: r.distribution,
    otherMarketingActions: r.otherMarketingActions,
    prospectionActions: r.prospectionActions,
    upcomingActions: r.upcomingActions,
    visites: r.visites,
  }));

  return {
    espaceSlug: latest.espaceSlug,
    espaceName: latest.espaceName,
    espaceAddress: latest.espaceAddress,
    marketingStartDate: latest.marketingStartDate,
    ownerName: latest.ownerName,
    intro: latest.intro,
    anonymizeVisitProspects: latest.anonymizeVisitProspects,
    recommendations: latest.recommendations,
    similarEspaces: latest.similarEspaces,
    presentationUrl: latest.presentationUrl,
    hiddenSections: latest.hiddenSections,
    createdAt: earliestCreatedAt || latest.createdAt,
    updatedAt: new Date().toISOString(),
    months: sortMonthsDesc(months),
  };
}

// ---- Local filesystem fallback (dev only) ----

function localLegacyFileNames(espaceSlug: string): string[] {
  if (!fs.existsSync(DATA_DIR)) return [];
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.startsWith(`${espaceSlug}-`) && f.endsWith(".json"));
}

function readLocalJson(fileName: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, fileName), "utf-8"));
}

function getLocalRapport(espaceSlug: string): RapportData | null {
  const newPath = path.join(DATA_DIR, `${espaceSlug}.json`);
  if (fs.existsSync(newPath)) {
    return JSON.parse(fs.readFileSync(newPath, "utf-8")) as RapportData;
  }

  const legacyFiles = localLegacyFileNames(espaceSlug);
  if (legacyFiles.length === 0) return null;

  const legacyItems = legacyFiles
    .map((f) => readLocalJson(f))
    .filter(isLegacyRapport);
  if (legacyItems.length === 0) return null;

  const merged = mergeLegacyRapports(legacyItems);

  // Les anciens fichiers ne sont volontairement jamais supprimés : ils
  // deviennent simplement inutilisés (le fichier fusionné est trouvé en
  // premier lors des prochaines lectures). Ça garde la migration
  // trivialement réversible — un rollback du code retombe sur les anciens
  // fichiers intacts.
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(newPath, JSON.stringify(merged, null, 2));

  return merged;
}

function getAllLocalRapportSlugs(): string[] {
  if (!fs.existsSync(DATA_DIR)) return [];
  const slugs = new Set<string>();
  for (const file of fs.readdirSync(DATA_DIR).filter((f) => f.endsWith(".json"))) {
    const base = file.replace(/\.json$/, "");
    // New format file: "{slug}.json" — legacy format: "{slug}-{month}.json"
    const legacyMatch = base.match(/^(.+)-\d{4}-\d{2}$/);
    slugs.add(legacyMatch ? legacyMatch[1] : base);
  }
  return Array.from(slugs);
}

// ---- Vercel Blob (production) ----

async function getBlobRapport(espaceSlug: string): Promise<RapportData | null> {
  try {
    const { blobs } = await list({ prefix: `rapports/${espaceSlug}` });

    const newBlob = blobs.find((b) => b.pathname === rapportBlobPath(espaceSlug));
    if (newBlob) {
      const res = await fetch(newBlob.url, { cache: "no-store" });
      if (res.ok) return (await res.json()) as RapportData;
    }

    const legacyBlobs = blobs.filter((b) => {
      const rest = b.pathname.slice("rapports/".length);
      return rest.startsWith(`${espaceSlug}-`) && rest.endsWith(".json");
    });
    if (legacyBlobs.length === 0) return null;

    const legacyItems: LegacyRapportData[] = [];
    for (const blob of legacyBlobs) {
      const res = await fetch(blob.url, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (isLegacyRapport(data)) legacyItems.push(data);
      }
    }
    if (legacyItems.length === 0) return null;

    const merged = mergeLegacyRapports(legacyItems);

    // Les anciens blobs ne sont volontairement jamais supprimés : ils
    // deviennent simplement inutilisés (le blob fusionné est trouvé en
    // premier lors des prochaines lectures). Ça garde la migration
    // trivialement réversible — un rollback du déploiement retombe sur les
    // anciens blobs intacts.
    await put(rapportBlobPath(espaceSlug), JSON.stringify(merged, null, 2), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: JSON_BLOB_CACHE_MAX_AGE,
    });

    return merged;
  } catch {
    return null; // Blob not configured
  }
}

/**
 * Resolves the single rapport of an espace, transparently merging any
 * legacy per-month rapports into the new shape (and persisting the merge)
 * on first access. Checks Blob first, then falls back to local JSON files.
 */
export async function resolveRapport(espaceSlug: string): Promise<RapportData | null> {
  const blobResult = await getBlobRapport(espaceSlug);
  const rapport = blobResult || getLocalRapport(espaceSlug);
  if (!rapport) return null;

  // Les visites sont toujours réordonnées à la lecture (plus récentes en
  // premier), quel que soit l'ordre dans lequel elles ont été enregistrées
  // (ajout manuel, publication depuis la file d'attente...). Ça couvre aussi
  // les rapports déjà existants, sans script de migration.
  return {
    ...rapport,
    months: rapport.months.map((m) => ({ ...m, visites: sortVisitesDesc(m.visites) })),
  };
}

/** Resolves every espace's rapport (used by the unfiltered rapports listing). */
export async function resolveAllRapports(): Promise<RapportData[]> {
  const slugs = new Set<string>();
  for (const espace of getAllEspaces()) slugs.add(espace.slug);
  for (const slug of getAllLocalRapportSlugs()) slugs.add(slug);

  try {
    const { blobs } = await list({ prefix: "rapports/" });
    for (const blob of blobs) {
      const match = blob.pathname.match(/^rapports\/(.+?)(?:-\d{4}-\d{2})?\.json$/);
      if (match) slugs.add(match[1]);
    }
  } catch {
    // Blob not configured
  }

  const rapports: RapportData[] = [];
  for (const slug of Array.from(slugs)) {
    const rapport = await resolveRapport(slug);
    if (rapport) rapports.push(rapport);
  }
  return rapports;
}

export async function saveRapport(rapport: RapportData): Promise<void> {
  const json = JSON.stringify(rapport, null, 2);
  try {
    await put(rapportBlobPath(rapport.espaceSlug), json, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: JSON_BLOB_CACHE_MAX_AGE,
    });
  } catch {
    // Blob not configured — write locally instead
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(path.join(DATA_DIR, `${rapport.espaceSlug}.json`), json);
  }
}

export async function deleteRapport(espaceSlug: string): Promise<void> {
  try {
    const { blobs } = await list({ prefix: `rapports/${espaceSlug}` });
    for (const blob of blobs) await del(blob.url);
  } catch {
    // Blob not configured
  }
  const localPath = path.join(DATA_DIR, `${espaceSlug}.json`);
  if (fs.existsSync(localPath)) fs.unlinkSync(localPath);
}

/**
 * Photos du carrousel du hero d'un rapport : la sélection du BizDev, réduite
 * aux photos encore présentes sur la page espace (une photo retirée de
 * l'espace est supprimée du stockage) ; sans sélection, toutes les photos de
 * l'espace.
 */
export async function resolveRapportHeroPhotos(rapport: RapportData): Promise<string[]> {
  const espace = await resolveEspaceBySlug(rapport.espaceSlug).catch(() => null);
  const available = espaceGalleryPhotos(espace);
  if (!rapport.heroPhotos) return available;
  if (!espace) return rapport.heroPhotos;
  const still = new Set(available);
  return rapport.heroPhotos.filter((p) => still.has(p));
}
