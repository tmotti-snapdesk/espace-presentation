"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Camera, Check, Heart, Mail, Newspaper, Phone, Sparkles, Star, type LucideIcon } from "lucide-react";
import { EventSpace, EventUsage } from "@/types/evenementiel";
import LocationMap from "@/components/showcase/LocationMap";
import TestimonialBlock from "@/components/showcase/TestimonialBlock";
import LpStickyCta from "@/components/lp/LpStickyCta";
import EventLeadForm from "./EventLeadForm";

// Landing page d'un espace événementiel : même DA et même rythme que les
// fiches espaces (/espaces/[slug]) — hero vidéo plein écran, sections
// alternées crème/blanc, kicker rose + titre + filet — avec des sections
// propres à l'événementiel (usages, showroom, plans en deux configurations).

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-50px" },
  transition: { duration: 0.7 },
};

function SectionTitle({
  kicker,
  title,
  children,
  light = false,
}: {
  kicker: string;
  title: React.ReactNode;
  children?: React.ReactNode;
  light?: boolean;
}) {
  return (
    <motion.div className="text-center mb-14 md:mb-16" {...reveal}>
      <p className="luxury-label mb-4">{kicker}</p>
      <h2 className={`luxury-heading mb-4 ${light ? "text-white" : "text-luxury-charcoal"}`}>{title}</h2>
      <div className="luxury-divider mx-auto" />
      {children && (
        <div
          className={`mt-8 text-lg max-w-2xl mx-auto font-light leading-relaxed space-y-4 ${
            light ? "text-white/80" : "text-luxury-slate"
          }`}
        >
          {children}
        </div>
      )}
    </motion.div>
  );
}

function Photo({ src, alt, className, sizes }: { src: string; alt: string; className: string; sizes: string }) {
  return (
    <div className={`relative overflow-hidden rounded-lg ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-700 hover:scale-105"
      />
    </div>
  );
}

/* ---------- Hero ---------- */

function Hero({ space }: { space: EventSpace }) {
  const stats = [
    { label: "Surface", value: space.surface },
    { label: "Arrondissement", value: space.district },
    { label: "Niveaux", value: space.levels },
    { label: "Tarif journalier", value: space.dailyRate },
  ];

  return (
    <section className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-luxury-dark">
      {space.heroVideo ? (
        <video
          autoPlay
          loop
          muted
          playsInline
          poster={space.heroImage}
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={space.heroVideo} type="video/mp4" />
        </video>
      ) : (
        <Image src={space.heroImage} alt={space.name} fill priority sizes="100vw" className="object-cover" />
      )}
      <div className="absolute inset-0 video-overlay" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/60 via-black/25 to-transparent" />

      <motion.div
        className="absolute top-8 inset-x-6 md:inset-x-12 lg:inset-x-24 z-10 flex items-center justify-between"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <Image
          src="/images/Logo Snapdesk Blanc.png"
          alt="Snapdesk"
          width={160}
          height={40}
          className="h-8 md:h-10 w-auto"
          priority
        />
        <a
          href="#form"
          className="hidden sm:inline-flex items-center px-6 py-3 rounded-full border-2 border-white/80 text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-white hover:text-luxury-charcoal transition-colors"
        >
          Demander un devis
        </a>
      </motion.div>

      <div className="relative z-10 h-full flex flex-col justify-end pb-20 px-6 md:px-12 lg:px-24">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }}>
          <p className="luxury-label text-white/85 mb-4">Snapdesk présente · {space.kicker}</p>
          <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold italic uppercase leading-none text-white mb-5 drop-shadow-lg">
            {space.name}
          </h1>
          <p className="text-lg md:text-2xl text-white/90 font-light mb-10 max-w-2xl">{space.subtitle}</p>
          <div className="flex flex-wrap gap-x-10 gap-y-6 md:gap-x-16 text-white/90">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-xs uppercase tracking-[0.2em] text-white/70 mb-1">{s.label}</p>
                <p className="text-2xl md:text-3xl font-serif">{s.value}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="w-[1px] h-12 bg-white/40" />
      </motion.div>
    </section>
  );
}

/* ---------- L'espace ---------- */

function Presentation({ space }: { space: EventSpace }) {
  const figures = [
    { value: space.surface, label: "Surface totale" },
    { value: space.levels, label: "Niveaux" },
    { value: "Bastille", label: "À quelques minutes" },
    { value: "Sur rue", label: "Vitrine" },
  ];

  return (
    <section className="section-padding bg-luxury-cream">
      <div className="max-w-7xl mx-auto">
        <SectionTitle kicker="L'espace" title={`Un loft modulable de ${space.surface}`}>
          {space.description.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </SectionTitle>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-14">
          {figures.map((f, i) => (
            <motion.div key={f.label} className="luxury-card text-center" {...reveal} transition={{ duration: 0.6, delay: i * 0.1 }}>
              <p className="text-2xl md:text-3xl font-serif text-luxury-charcoal mb-2">{f.value}</p>
              <p className="text-xs md:text-sm text-luxury-slate uppercase tracking-wider">{f.label}</p>
            </motion.div>
          ))}
        </div>

        <motion.div className="text-center" {...reveal}>
          <p className="luxury-label mb-6">Configuration</p>
          <div className="flex flex-wrap justify-center gap-3 md:gap-4">
            {space.features.map((feature) => (
              <span
                key={feature}
                className="inline-flex items-center gap-2 px-5 md:px-6 py-3 border border-primary-200 text-sm text-luxury-slate tracking-wide bg-white/50"
              >
                <Check className="w-3.5 h-3.5 text-luxury-gold shrink-0" strokeWidth={2} />
                {feature}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- Usages ---------- */

const USAGE_ICONS: Record<NonNullable<EventUsage["icon"]>, LucideIcon> = {
  press: Newspaper,
  launch: Sparkles,
  camera: Camera,
};

function Usages({ space }: { space: EventSpace }) {
  const featured = space.usages.filter((u) => u.featured);
  const others = space.usages.filter((u) => !u.featured);

  return (
    <section className="section-padding bg-white">
      <div className="max-w-7xl mx-auto">
        <SectionTitle kicker="Usages événementiels" title="Deux plateaux pensés pour recevoir du public" />

        {/* À la une : grandes cartes photo */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 mb-4 md:mb-5">
          {featured.map((u, i) => (
            <motion.article
              key={u.title}
              className="group relative overflow-hidden rounded-2xl aspect-[4/5] sm:aspect-[16/10] md:aspect-[4/5] bg-luxury-charcoal"
              {...reveal}
              transition={{ duration: 0.6, delay: i * 0.1 }}
            >
              {u.image && (
                <Image
                  src={u.image}
                  alt={u.title}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/35" />
              <div className="relative h-full flex flex-col justify-between p-7 md:p-8 text-white">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/90 text-luxury-charcoal text-[11px] font-semibold uppercase tracking-[0.16em]">
                    À la une
                  </span>
                  <span className="font-serif text-sm text-white/90 tabular-nums">0{i + 1}</span>
                </div>
                <div>
                  <h3 className="font-serif text-2xl md:text-[28px] leading-tight mb-3">{u.title}</h3>
                  <div className="h-[2px] w-10 bg-luxury-gold mb-4 transition-all duration-500 group-hover:w-20" />
                  <p className="font-light leading-relaxed text-white/85">{u.text}</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Autres usages : cartes légères avec icône */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {others.map((u, i) => {
            const Icon = u.icon ? USAGE_ICONS[u.icon] : Sparkles;
            return (
              <motion.article
                key={u.title}
                className="group flex gap-5 rounded-2xl bg-luxury-surface p-7 md:p-8 transition-all duration-300 hover:bg-white hover:shadow-[0_10px_30px_rgba(0,0,0,0.07)] hover:-translate-y-0.5"
                {...reveal}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }}
              >
                <span className="shrink-0 w-12 h-12 rounded-full bg-luxury-gold/15 flex items-center justify-center transition-colors duration-300 group-hover:bg-luxury-gold">
                  <Icon className="w-5 h-5 text-luxury-gold-dark transition-colors duration-300 group-hover:text-white" strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="font-serif text-xl text-luxury-charcoal mb-2">{u.title}</h3>
                  <p className="font-light leading-relaxed text-luxury-slate">{u.text}</p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Les espaces (blocs alternés) ---------- */

function Spaces({ space }: { space: EventSpace }) {
  return (
    <>
      {space.spaces.map((block, idx) => {
        const reversed = idx % 2 === 1;
        const [main, ...rest] = block.photos;
        return (
          <section key={block.title} className={`section-padding ${idx % 2 === 0 ? "bg-luxury-cream" : "bg-white"}`}>
            <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
              <motion.div
                className={`lg:col-span-4 ${reversed ? "lg:order-2" : ""}`}
                initial={{ opacity: 0, x: reversed ? 20 : -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <p className="luxury-label mb-4">{block.kicker}</p>
                <h2 className="luxury-heading text-luxury-charcoal mb-6">{block.title}</h2>
                <div className="luxury-divider mb-8" />
                <p className="text-luxury-slate leading-relaxed font-light text-lg">{block.text}</p>
                {block.note && <p className="mt-4 text-sm text-luxury-muted">{block.note}</p>}
              </motion.div>

              <motion.div
                className={`lg:col-span-8 grid gap-4 ${
                  rest.length === 1 ? "grid-cols-3" : rest.length ? "grid-cols-2" : "grid-cols-1"
                }`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.15 }}
              >
                <Photo
                  src={main}
                  alt={`${space.name} — ${block.title}`}
                  className={
                    rest.length === 1 ? "col-span-2 aspect-[4/3]" : rest.length ? "col-span-2 aspect-[16/9]" : "aspect-[16/9]"
                  }
                  sizes="(min-width: 1024px) 66vw, 100vw"
                />
                {rest.map((photo, i) => (
                  <Photo
                    key={photo}
                    src={photo}
                    alt={`${space.name} — ${block.title} ${i + 2}`}
                    className={rest.length === 1 ? "col-span-1 h-full" : "aspect-[4/3]"}
                    sizes="(min-width: 1024px) 33vw, 50vw"
                  />
                ))}
              </motion.div>
            </div>
          </section>
        );
      })}
    </>
  );
}

/* ---------- Showroom ---------- */

function Showroom({ space }: { space: EventSpace }) {
  const [a, b, c, d] = space.showroom.photos;
  return (
    <section className="section-padding bg-luxury-charcoal">
      <div className="max-w-7xl mx-auto">
        <SectionTitle kicker="Mise en scène" title={space.showroom.title} light>
          <p>{space.showroom.text}</p>
        </SectionTitle>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {a && <Photo src={a} alt="Showroom de plain-pied" className="col-span-2 aspect-[6/5]" sizes="(min-width: 768px) 50vw, 100vw" />}
          {b && <Photo src={b} alt="Showroom en rez-de-jardin" className="col-span-2 aspect-[6/5]" sizes="(min-width: 768px) 50vw, 100vw" />}
          {c && <Photo src={c} alt="Showroom — salon de réception" className="col-span-1 md:col-span-2 aspect-[9/10] md:aspect-[16/9]" sizes="50vw" />}
          {d && <Photo src={d} alt="Showroom — escalier et salon" className="col-span-1 md:col-span-2 aspect-[9/10] md:aspect-[16/9]" sizes="50vw" />}
        </div>
        <p className="mt-6 text-center text-sm text-white/50">*Visuels non contractuels.</p>
      </div>
    </section>
  );
}

/* ---------- Plans ---------- */

function Plans({ space }: { space: EventSpace }) {
  const [floorIdx, setFloorIdx] = useState(0);
  const [config, setConfig] = useState<"bureau" | "showroom">("showroom");
  const floor = space.floors[floorIdx];
  const src = config === "bureau" ? floor.planBureau : floor.planShowroom;

  const pill = (active: boolean) =>
    `px-5 py-2.5 rounded-full text-xs md:text-sm font-bold uppercase tracking-[0.06em] transition-colors ${
      active ? "bg-luxury-gold text-white" : "text-luxury-charcoal hover:text-luxury-gold"
    }`;

  return (
    <section className="section-padding bg-luxury-cream">
      <div className="max-w-6xl mx-auto">
        <SectionTitle kicker="Aménagement" title="Plans du lieu">
          <p>Passez d&apos;une configuration à l&apos;autre pour visualiser le lieu au quotidien ou le jour J.</p>
        </SectionTitle>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 mb-10">
          <div className="inline-flex p-1 rounded-full bg-white border border-luxury-border" role="tablist" aria-label="Niveau">
            {space.floors.map((f, i) => (
              <button key={f.label} type="button" role="tab" aria-selected={i === floorIdx} onClick={() => setFloorIdx(i)} className={pill(i === floorIdx)}>
                {f.label}
              </button>
            ))}
          </div>
          <div className="inline-flex p-1 rounded-full bg-white border border-luxury-border" role="tablist" aria-label="Configuration">
            {(["showroom", "bureau"] as const).map((c) => (
              <button key={c} type="button" role="tab" aria-selected={c === config} onClick={() => setConfig(c)} className={pill(c === config)}>
                {c === "showroom" ? "En showroom" : "En bureau"}
              </button>
            ))}
          </div>
        </div>

        <motion.div
          key={src}
          className="relative w-full rounded-xl bg-[#eef0f0] p-4 md:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Image
            src={src}
            alt={`Plan — ${floor.label} ${config === "showroom" ? "en showroom" : "en bureau"}`}
            width={2468}
            height={888}
            className="w-full h-auto"
            sizes="(min-width: 1152px) 1100px, 100vw"
          />
        </motion.div>
        <p className="mt-4 text-right text-sm text-luxury-muted">*Visuels non contractuels.</p>
      </div>
    </section>
  );
}

/* ---------- Localisation ---------- */

function Location({ space }: { space: EventSpace }) {
  return (
    <section className="section-padding bg-white">
      <div className="max-w-7xl mx-auto">
        <SectionTitle kicker="Localisation" title="Au cœur du 11e">
          <p>{space.displayAddress}</p>
        </SectionTitle>

        <div className="grid lg:grid-cols-3 gap-8">
          <motion.div className="lg:col-span-2 h-[320px] sm:h-auto sm:aspect-[16/10] min-w-0" {...reveal}>
            <LocationMap address={space.mapAddress} name={space.name} />
          </motion.div>

          <motion.div className="flex flex-col justify-center" {...reveal} transition={{ duration: 0.7, delay: 0.15 }}>
            <p className="luxury-label mb-6">Accès métro</p>
            <div className="space-y-5 mb-10">
              {space.metroStations.map((station) => (
                <div key={station.name} className="flex items-center gap-4 pb-5 border-b border-primary-100 last:border-0 last:pb-0">
                  <div className="w-10 h-10 shrink-0 rounded-full bg-luxury-charcoal text-white flex items-center justify-center text-sm font-medium">
                    {station.lines}
                  </div>
                  <div>
                    <p className="font-medium text-luxury-charcoal">{station.name}</p>
                    <p className="text-sm text-luxury-slate">{station.distance}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="luxury-label mb-5">Nos coups de cœur</p>
            <ul className="space-y-3">
              {space.favorites.map((f) => (
                <li key={f} className="flex items-center gap-3 text-luxury-charcoal">
                  <Heart className="w-4 h-4 text-luxury-gold shrink-0" strokeWidth={1.75} />
                  {f}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Éléments clés ---------- */

function KeyElements({ space }: { space: EventSpace }) {
  const elements = [
    { label: "Disponibilité", value: space.availability },
    { label: `Surface · ${space.levels} niveaux`, value: space.surface },
    { label: "Tarif journalier", value: space.dailyRate },
  ];
  return (
    <section className="section-padding bg-luxury-cream">
      <div className="max-w-7xl mx-auto">
        <SectionTitle kicker="Conditions" title="Éléments clés" />
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col gap-4">
            {elements.map((el, i) => (
              <motion.div
                key={el.label}
                className="flex-1 bg-white rounded-lg px-8 py-7 shadow-[0_2px_8px_rgba(0,0,0,0.05)] flex items-center justify-between gap-6"
                {...reveal}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              >
                <p className="text-xs font-medium uppercase tracking-[2px] text-luxury-charcoal/70">{el.label}</p>
                <p className="text-3xl md:text-4xl font-serif text-luxury-champagne text-right">{el.value}</p>
              </motion.div>
            ))}
            <a href="#form" className="luxury-btn mt-2">
              Réserver le lieu
            </a>
          </div>
          <motion.div className="lg:col-span-7 min-h-[320px]" {...reveal} transition={{ duration: 0.7, delay: 0.2 }}>
            <Photo src={space.keyPhoto} alt={`${space.name} — salon d'accueil`} className="h-full min-h-[320px]" sizes="(min-width: 1024px) 58vw, 100vw" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Réassurance ---------- */

function Reassurance({ space }: { space: EventSpace }) {
  const stats = [
    { value: "17 000 m²", label: "Répartis sur 57 sites" },
    { value: "28", label: "Personnes dans l'équipe" },
    { value: "2019", label: "Année de création" },
    { value: "4,8", label: "Note Google vérifiée", star: true },
  ];
  return (
    <section className="section-padding bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
          <motion.div {...reveal}>
            <p className="luxury-label mb-4">À propos</p>
            <h2 className="luxury-heading text-luxury-charcoal mb-6">
              Snapdesk,
              <br />
              <span className="text-luxury-gold">un acteur majeur</span>
              <br />
              du marché parisien
            </h2>
            <div className="luxury-divider mb-8" />
            <p className="text-luxury-slate leading-relaxed font-light text-lg">
              Architectes, chefs de projet, commercialisateurs : une équipe pluridisciplinaire gère nos espaces au
              quotidien et vous accompagne de la visite jusqu&apos;au jour J.
            </p>
          </motion.div>
          <div className="grid grid-cols-2 gap-4 md:gap-6">
            {stats.map((s, i) => (
              <motion.div key={s.label} className="luxury-card text-center" {...reveal} transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}>
                <p className="text-3xl md:text-5xl font-serif text-luxury-gold mb-3 inline-flex items-center gap-2">
                  {s.value}
                  {s.star && <Star className="w-6 h-6 md:w-8 md:h-8 fill-luxury-gold text-luxury-gold" />}
                </p>
                <p className="text-xs md:text-sm uppercase tracking-wider text-luxury-slate">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div {...reveal}>
          <p className="luxury-label text-center mb-8">Ils nous font confiance</p>
          <div className="relative w-full max-w-5xl mx-auto aspect-[1875/245]">
            <Image src={space.clientLogos} alt="Logos de clients Snapdesk" fill sizes="(min-width: 1024px) 1024px, 100vw" className="object-contain" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- Contact ---------- */

function Contact({ space }: { space: EventSpace }) {
  return (
    <section id="form" className="section-padding bg-luxury-cream scroll-mt-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          <motion.div {...reveal}>
            <p className="luxury-label mb-4">Vous avez un projet ?</p>
            <h2 className="luxury-heading text-luxury-charcoal mb-6">Parlons de votre événement</h2>
            <div className="luxury-divider mb-8" />
            <p className="text-luxury-slate leading-relaxed font-light text-lg mb-8">
              Dites-nous ce que vous imaginez : nous revenons vers vous avec une proposition sur mesure, ou pour
              organiser une visite du lieu.
            </p>
            <div className="space-y-4">
              <a href={`mailto:${space.contact.email}`} className="flex items-center gap-4 text-luxury-charcoal hover:text-luxury-gold transition-colors">
                <span className="w-11 h-11 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <Mail className="w-4 h-4 text-luxury-gold" />
                </span>
                {space.contact.email}
              </a>
              <a href={`tel:${space.contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-4 text-luxury-charcoal hover:text-luxury-gold transition-colors">
                <span className="w-11 h-11 rounded-full bg-white flex items-center justify-center shadow-sm">
                  <Phone className="w-4 h-4 text-luxury-gold" />
                </span>
                {space.contact.phone}
              </a>
            </div>
          </motion.div>

          <motion.div className="bg-white rounded-xl p-6 md:p-10 shadow-[0_8px_24px_rgba(0,0,0,0.06)]" {...reveal} transition={{ duration: 0.7, delay: 0.15 }}>
            <EventLeadForm espaceName={space.name} espaceSlug={space.slug} usages={space.usages.map((u) => u.title)} />
          </motion.div>
        </div>

        <motion.div className="relative mt-16 w-full aspect-[2000/418] min-h-[160px] rounded-xl overflow-hidden" {...reveal}>
          <Image src={space.teamPhoto} alt="L'équipe Snapdesk" fill sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover" />
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-white px-6 py-12 text-center border-t border-primary-100">
      <p className="text-luxury-gold font-serif text-2xl font-semibold mb-2">Snapdesk</p>
      <p className="text-sm text-luxury-slate">Venez pour la flexibilité, restez pour l&apos;expérience</p>
    </footer>
  );
}

export default function EventShowcasePage({ space }: { space: EventSpace }) {
  return (
    <main>
      <Hero space={space} />
      <Presentation space={space} />
      <Usages space={space} />
      <Spaces space={space} />
      <Showroom space={space} />
      <Plans space={space} />
      <Location space={space} />
      <KeyElements space={space} />
      <TestimonialBlock testimonial={space.testimonial} />
      <Reassurance space={space} />
      <Contact space={space} />
      <Footer />
      <LpStickyCta text="Demander un devis" />
    </main>
  );
}
