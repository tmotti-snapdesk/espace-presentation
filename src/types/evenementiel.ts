import { MetroStation, Testimonial } from "@/types/espace";

/** Un usage proposé (pop-up store, showroom…). `featured` = carte « À la une ». */
export interface EventUsage {
  title: string;
  text: string;
  featured?: boolean;
  /** Photo de fond des cartes « À la une ». */
  image?: string;
  /** Icône des cartes secondaires (voir USAGE_ICONS dans EventShowcasePage). */
  icon?: "press" | "launch" | "camera";
}

/** Un bloc photo + texte de la section « Les espaces ». */
export interface EventSpaceBlock {
  kicker: string;
  title: string;
  text: string;
  photos: string[];
  /** Mention affichée sous le texte (ex. « Visuels non contractuels »). */
  note?: string;
}

/** Un niveau du lieu, avec son plan en configuration bureau et en showroom. */
export interface EventFloor {
  label: string;
  planBureau: string;
  planShowroom: string;
}

export interface EventSpace {
  slug: string;
  name: string;
  kicker: string;
  subtitle: string;
  heroImage: string;
  /** Vidéo de fond du hero (boucle muette) ; heroImage sert de poster. */
  heroVideo?: string;
  description: string[];
  surface: string;
  district: string;
  levels: string;
  availability: string;
  dailyRate: string;
  /** Adresse utilisée pour placer le ping sur la carte. */
  mapAddress: string;
  /** Adresse affichée sous le titre de la section localisation. */
  displayAddress: string;
  features: string[];
  usages: EventUsage[];
  spaces: EventSpaceBlock[];
  /** Rendus d'aménagement en showroom (visuels non contractuels). */
  showroom: { title: string; text: string; photos: string[] };
  floors: EventFloor[];
  /** Photo affichée à côté des éléments clés. */
  keyPhoto: string;
  metroStations: MetroStation[];
  favorites: string[];
  testimonial: Testimonial;
  contact: { email: string; phone: string };
  teamPhoto: string;
  clientLogos: string;
}
