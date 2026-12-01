import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { EVENT_SPACES, getEventSpace } from "@/data/evenementiel";
import EventShowcasePage from "@/components/evenementiel/EventShowcasePage";

// Contenu statique (src/data/evenementiel.ts) : pages générées au build.
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(EVENT_SPACES).map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const space = getEventSpace(params.slug);
  if (!space) return { title: "Espace non trouvé" };

  const title = `${space.name} — ${space.kicker} à Paris ${space.district.split(" ")[0]} | Snapdesk`;
  const description = `${space.subtitle}. ${space.surface} sur ${space.levels} niveaux pour vos pop-up stores, showrooms, press days et lancements. À partir de ${space.dailyRate} / jour.`;
  return {
    title,
    description,
    openGraph: { title, description, images: [{ url: space.heroImage }] },
  };
}

export default function EvenementielPage({ params }: { params: { slug: string } }) {
  const space = getEventSpace(params.slug);
  if (!space) notFound();
  return <EventShowcasePage space={space} />;
}
