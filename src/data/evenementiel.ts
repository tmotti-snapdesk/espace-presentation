import { EventSpace } from "@/types/evenementiel";

// Landing pages des espaces événementiels, servies sur /evenementiel/<slug>.
// Contenu repris de la présentation commerciale de chaque lieu ; les images
// vivent dans public/evenementiel/<slug>/.

const IMG = "/evenementiel/loft-sabin";

const loftSabin: EventSpace = {
  slug: "loft-sabin",
  name: "Loft Sabin",
  kicker: "Espace événementiel",
  subtitle: "Duplex au cœur du 11e, à quelques minutes de Bastille",
  heroImage: `${IMG}/hero.webp`,
  heroVideo: `${IMG}/hero.mp4`,
  description: [
    "Au rez-de-chaussée d’un immeuble ancien, ce loft de 357 m² s’étend sur deux niveaux reliés par un large escalier : un plateau sur rue à colonnes en fonte, un salon d’accueil et des salles vitrées.",
    "En bas, un second plateau climatisé, éclairé par des baies hautes. Bureau en full service au quotidien, il se réinvente le temps d’un événement en pop-up store, showroom ou press day.",
  ],
  surface: "357 m²",
  district: "11e — Paris",
  levels: "2",
  availability: "Après accord",
  dailyRate: "2 000 €",
  mapAddress: "Rue Saint-Sabin, 75011 Paris",
  displayAddress: "Rue Saint-Sabin, Paris 11e — entre Bastille et Oberkampf",
  features: ["Vitrine sur rue", "Salon d’accueil", "Salles fermées vitrées", "Climatisation", "Sanitaires"],
  usages: [
    {
      title: "Pop-up store",
      text: "Installez une boutique éphémère directement sur rue.",
      featured: true,
      image: `${IMG}/showroom-rdc.webp`,
    },
    {
      title: "Showroom & vente privée",
      text: "Présentez vos collections et recevez vos clients sur rendez-vous, au rez-de-chaussée comme au rez-de-jardin.",
      featured: true,
      image: `${IMG}/showroom-jardin.webp`,
    },
    {
      title: "Bureau full service",
      text: "Le reste de l’année, un bureau clé en main, entièrement géré par Snapdesk.",
      featured: true,
      image: `${IMG}/rdc-plateau.webp`,
    },
    {
      title: "Press day",
      text: "Recevez presse et influenceurs au salon d’accueil, puis dans les espaces fermés.",
      icon: "press",
    },
    {
      title: "Lancement",
      text: "Réunissez vos invités autour du salon d’accueil du rez-de-chaussée.",
      icon: "launch",
    },
    {
      title: "Shooting photo & vidéo",
      text: "Profitez des baies sur rue et des murs blancs pour vos prises de vue.",
      icon: "camera",
    },
  ],
  spaces: [
    {
      kicker: "Rez-de-chaussée",
      title: "Un plateau de plain-pied",
      text: "Côté rue, un grand plateau rythmé par des colonnes en fonte, baigné de lumière par de hautes baies vitrées. Le salon d’accueil donne le ton dès l’entrée.",
      photos: [`${IMG}/rdc-plateau.webp`, `${IMG}/rdc-plateau-2.webp`],
    },
    {
      kicker: "Rez-de-jardin",
      title: "Un deuxième plateau au rez-de-jardin",
      text: "Relié par un large escalier, un second plateau climatisé aux murs blancs, éclairé par des baies hautes : idéal pour prolonger le parcours de vos invités.",
      photos: [`${IMG}/jardin-1.webp`, `${IMG}/jardin-2.webp`, `${IMG}/jardin-3.webp`],
    },
    {
      kicker: "Salles vitrées",
      title: "Des espaces fermés",
      text: "Des salles vitrées et équipées d’écrans pour vos rendez-vous clients, interviews presse ou réunions en petit comité, à l’écart de l’agitation de l’événement.",
      photos: [`${IMG}/salle-reunion.webp`],
    },
  ],
  showroom: {
    title: "Imaginez votre showroom",
    text: "Portants, tables de présentation, salon pour recevoir : les deux plateaux se transforment en un parcours de marque, du rez-de-chaussée sur rue au rez-de-jardin.",
    photos: [
      `${IMG}/showroom-rdc.webp`,
      `${IMG}/showroom-jardin.webp`,
      `${IMG}/showroom-rdc-2.webp`,
      `${IMG}/showroom-jardin-2.webp`,
    ],
  },
  keyPhoto: `${IMG}/salon-accueil.webp`,
  floors: [
    {
      label: "Rez-de-chaussée",
      planBureau: `${IMG}/plan-rdc.webp`,
      planShowroom: `${IMG}/plan-rdc-showroom.webp`,
    },
    {
      label: "Niveau inférieur",
      planBureau: `${IMG}/plan-inferieur.webp`,
      planShowroom: `${IMG}/plan-inferieur-showroom.webp`,
    },
  ],
  metroStations: [
    { name: "Bréguet-Sabin", lines: "5", distance: "À deux pas" },
    { name: "Richard-Lenoir", lines: "5", distance: "Quelques minutes à pied" },
    { name: "Chemin Vert", lines: "8", distance: "Quelques minutes à pied" },
  ],
  favorites: ["Recoin", "Café de l’Industrie", "Maison Bréguet"],
  testimonial: {
    quote:
      "Tilkal travaille avec Snapdesk depuis 6 ans et toujours le même niveau d’excellence ! Leur professionnalisme, leur réactivité et leur sens du service client sont remarquables. Ils trouvent toujours une solution, avec une approche personnalisée et des petites attentions qui font la différence.",
    author: "Tilkal",
    role: "Client Snapdesk depuis 6 ans",
  },
  contact: { email: "ltinguely@snapdesk.co", phone: "07 57 81 02 50" },
  teamPhoto: `${IMG}/equipe.webp`,
  clientLogos: `${IMG}/logos-clients.webp`,
};

export const EVENT_SPACES: Record<string, EventSpace> = {
  [loftSabin.slug]: loftSabin,
};

export function getEventSpace(slug: string): EventSpace | null {
  return EVENT_SPACES[slug] ?? null;
}
