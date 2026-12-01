"use client";

import { motion } from "framer-motion";
import { RapportVideo, getVideoEmbed } from "@/types/rapport";

interface RapportVideosProps {
  videos: RapportVideo[];
}

function VideoPlayer({ video }: { video: RapportVideo }) {
  const embed = getVideoEmbed(video.url);
  if (!embed) return null;

  if (embed.kind === "link") {
    return (
      <a
        href={embed.src}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-full w-full items-center justify-center gap-3 text-luxury-champagne hover:text-white transition-colors"
      >
        <PlayIcon />
        <span className="text-sm uppercase tracking-[0.15em]">Voir la vidéo</span>
      </a>
    );
  }

  if (embed.kind === "file") {
    return (
      <video
        controls
        playsInline
        preload="metadata"
        className="h-full w-full bg-black object-contain"
        // #t=0.1 : affiche la première image comme vignette sur Safari/iOS.
        src={`${embed.src}#t=0.1`}
      />
    );
  }

  return (
    <iframe
      src={embed.src}
      title={video.title || "Vidéo"}
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
      className="h-full w-full border-0"
    />
  );
}

function PlayIcon() {
  return (
    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-luxury-champagne text-luxury-charcoal">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  );
}

export default function RapportVideos({ videos }: RapportVideosProps) {
  const playable = videos.filter((v) => getVideoEmbed(v.url));
  if (playable.length === 0) return null;
  const single = playable.length === 1;

  return (
    <section id="videos" className="section-padding bg-luxury-charcoal text-white scroll-mt-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          className="mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="luxury-label mb-4">En images</p>
          <h2 className="luxury-subheading text-white mb-4">
            {single ? "La vidéo du mois" : "Les vidéos du mois"}
          </h2>
          <div className="luxury-divider" />
        </motion.div>

        <div className={`grid gap-8 ${single ? "" : "md:grid-cols-2"}`}>
          {playable.map((video, i) => (
            <motion.figure
              key={video.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
            >
              <div className="no-print relative aspect-video overflow-hidden rounded-lg bg-black/40 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
                <VideoPlayer video={video} />
              </div>
              {/* À l'impression, une vidéo ne se lit pas : on donne le lien. */}
              <p className="hidden print:block text-sm break-all">
                Vidéo : <a href={video.url}>{video.url}</a>
              </p>
              {video.title && (
                <figcaption className="mt-4 flex items-center gap-3 text-white/85">
                  <span className="h-[2px] w-6 bg-luxury-gold shrink-0" />
                  <span className="font-serif text-lg">{video.title}</span>
                </figcaption>
              )}
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
