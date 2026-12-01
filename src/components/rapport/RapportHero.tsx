"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { formatMonthLabel, formatLongDate, RapportLink } from "@/types/rapport";

interface RapportHeroProps {
  espaceName: string;
  espaceAddress: string;
  month: string;
  marketingStartDate: string;
  ownerName: string;
  presentationUrl: string;
  extraLinks?: RapportLink[];
  /** Photos du carrousel de fond (photos de la page espace choisies par le BizDev). */
  photos?: string[];
}

const SLIDE_DURATION_MS = 5500;

/** Carrousel de fond du hero : fondu enchaîné + léger zoom, points de navigation. */
function HeroCarousel({ photos, alt }: { photos: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (photos.length < 2 || paused) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % photos.length), SLIDE_DURATION_MS);
    return () => clearTimeout(t);
  }, [index, paused, photos.length]);

  const go = (delta: number) => setIndex((i) => (i + delta + photos.length) % photos.length);

  return (
    <>
      <div className="absolute inset-0">
        <AnimatePresence initial={false}>
          <motion.div
            key={photos[index]}
            // À l'impression, seule la photo affichée est gardée.
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          >
            <motion.div
              className="absolute inset-0"
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: SLIDE_DURATION_MS / 1000 + 1.2, ease: "linear" }}
            >
              <Image
                src={photos[index]}
                alt={`${alt} — photo ${index + 1}`}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover"
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>
        {/* Voile anthracite : garde le texte lisible quelle que soit la photo. */}
        <div className="absolute inset-0 bg-gradient-to-t from-luxury-charcoal via-luxury-charcoal/60 to-luxury-charcoal/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-luxury-charcoal/70 via-transparent to-transparent" />
      </div>

      {photos.length > 1 && (
        <div
          className="no-print absolute z-20 right-6 md:right-12 lg:right-24 bottom-6 md:bottom-8 flex items-center gap-3"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Photo précédente"
            className="w-9 h-9 rounded-full border border-white/30 text-white/80 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <div className="flex items-center gap-1.5">
            {photos.map((p, i) => (
              <button
                key={p}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Photo ${i + 1}`}
                aria-current={i === index}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === index ? "w-6 bg-luxury-champagne" : "w-1.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Photo suivante"
            className="w-9 h-9 rounded-full border border-white/30 text-white/80 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      )}
    </>
  );
}

export default function RapportHero({
  espaceName,
  espaceAddress,
  month,
  marketingStartDate,
  ownerName,
  presentationUrl,
  extraLinks = [],
  photos = [],
}: RapportHeroProps) {
  const hasPhotos = photos.length > 0;
  const links = extraLinks.filter((l) => l.url);
  const monthLabel = formatMonthLabel(month);
  const startLabel = formatLongDate(marketingStartDate);

  const handlePrint = () => {
    if (typeof window !== "undefined") window.print();
  };

  return (
    <section
      className={`relative w-full overflow-hidden bg-luxury-charcoal text-white ${
        hasPhotos ? "min-h-[640px] md:min-h-[82vh] flex flex-col" : ""
      }`}
    >
      {hasPhotos && <HeroCarousel photos={photos} alt={espaceName} />}
      <div className={`absolute inset-0 opacity-[0.07] pointer-events-none ${hasPhotos ? "hidden" : ""}`}>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #e590a1 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className={`relative z-10 px-6 md:px-12 lg:px-24 pt-12 pb-20 ${hasPhotos ? "flex-1 flex pb-24" : ""}`}>
        <div className={`max-w-6xl mx-auto ${hasPhotos ? "w-full flex flex-col justify-between" : ""}`}>
          <div className="flex items-start justify-between gap-6 mb-16">
            <Image
              src="/images/Logo Snapdesk Blanc.png"
              alt="Snapdesk"
              width={160}
              height={40}
              className="h-8 md:h-10 w-auto"
              priority
            />
            <div className="flex flex-col items-end gap-4">
              <p className="luxury-label text-luxury-champagne text-right">
                Rapport de commercialisation
                <br />
                <span className="capitalize">{monthLabel}</span>
              </p>
              <button
                type="button"
                onClick={handlePrint}
                className="no-print inline-flex items-center gap-2 px-4 py-2 border border-white/30 text-white/90 text-xs uppercase tracking-[0.15em] font-medium hover:bg-white/10 transition-colors rounded"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                Télécharger en PDF
              </button>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.1 }}
          >
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-medium mb-6 tracking-tight">
              {espaceName}
            </h1>
            {espaceAddress && (
              <p className="text-white/70 text-lg md:text-xl font-light mb-10">
                {espaceAddress}
              </p>
            )}

            {(presentationUrl || links.length > 0) && (
            <div className="flex flex-wrap items-center gap-3 mb-10">
            {presentationUrl && (
              <a
                href={presentationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-6 py-3 bg-luxury-champagne text-luxury-charcoal text-sm uppercase tracking-[0.15em] font-medium rounded hover:bg-white transition-colors group"
              >
                Voir la présentation commerciale
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </a>
            )}
            {links.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 px-6 py-3 border border-luxury-champagne/60 text-luxury-champagne text-sm uppercase tracking-[0.15em] font-medium rounded hover:bg-white/10 transition-colors group"
              >
                {link.label}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                >
                  <path d="M7 17L17 7" />
                  <polyline points="8 7 17 7 17 16" />
                </svg>
              </a>
            ))}
            </div>
            )}

            <div className="flex flex-wrap items-end gap-x-16 gap-y-6 pt-10 border-t border-white/10">
              {startLabel && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-luxury-champagne/70 mb-2">
                    Commercialisé depuis
                  </p>
                  <p className="text-2xl font-serif text-white">{startLabel}</p>
                </div>
              )}
              {ownerName && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-luxury-champagne/70 mb-2">
                    Préparé pour
                  </p>
                  <p className="text-2xl font-serif text-luxury-champagne">
                    {ownerName}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
