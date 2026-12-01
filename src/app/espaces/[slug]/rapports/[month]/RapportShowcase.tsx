"use client";

import { useState } from "react";
import { RapportData, formatMonthLabel, sortMonthsDesc } from "@/types/rapport";
import RapportHero from "@/components/rapport/RapportHero";
import RapportSommaire from "@/components/rapport/RapportSommaire";
import RapportIntro from "@/components/rapport/RapportIntro";
import RapportMarketing from "@/components/rapport/RapportMarketing";
import RapportVideos from "@/components/rapport/RapportVideos";
import RapportProspection from "@/components/rapport/RapportProspection";
import RapportUpcoming from "@/components/rapport/RapportUpcoming";
import RapportVisites from "@/components/rapport/RapportVisites";
import RapportRecommendations from "@/components/rapport/RapportRecommendations";
import RapportMarketState from "@/components/rapport/RapportMarketState";
import RapportFooter from "@/components/rapport/RapportFooter";

interface RapportShowcaseProps {
  rapport: RapportData;
  initialMonth: string;
  heroPhotos?: string[];
}

export default function RapportShowcase({ rapport, initialMonth, heroPhotos = [] }: RapportShowcaseProps) {
  const months = sortMonthsDesc(rapport.months);
  const [activeMonth, setActiveMonth] = useState(
    months.find((m) => m.month === initialMonth)?.month || months[0]?.month || ""
  );

  const month = months.find((m) => m.month === activeMonth) || months[0];

  const upcomingActions = month?.upcomingActions || [];
  const videos = month?.videos || [];
  const visites = (month?.visites || []).filter((v) => v.status !== "pending");
  const hidden = new Set(rapport.hiddenSections || []);
  const isVisible = (id: string) => !hidden.has(id);

  const sommaire = [
    { id: "marketing", label: "Investissements & diffusion", show: true },
    { id: "videos", label: "En vidéo", show: videos.length > 0 },
    { id: "prospection", label: "Dernières actions menées", show: (month?.prospectionActions.length || 0) > 0 },
    { id: "actions-a-venir", label: "Actions à venir", show: upcomingActions.length > 0 },
    // L'interrupteur admin de l'état du marché garde son ancien nom « similaires ».
    { id: "etude-marche", label: "État du marché", show: isVisible("similaires") },
    { id: "preconisations", label: "Nos préconisations", show: rapport.recommendations.length > 0 },
    { id: "visites", label: "Visites du mois", show: visites.length > 0 },
  ]
    .filter((s) => s.show && isVisible(s.id))
    .map(({ id, label }) => ({ id, label }));

  if (!month) {
    return (
      <main className="rapport-printable">
        <p className="p-12 text-center text-luxury-slate">Aucune donnée pour ce rapport.</p>
      </main>
    );
  }

  return (
    <main className="rapport-printable">
      <RapportHero
        espaceName={rapport.espaceName}
        espaceAddress={rapport.espaceAddress}
        month={month.month}
        marketingStartDate={rapport.marketingStartDate}
        ownerName={rapport.ownerName}
        presentationUrl={rapport.presentationUrl || ""}
        extraLinks={rapport.extraLinks || []}
        photos={heroPhotos}
      />
      <RapportSommaire items={sommaire} />

      {/* En quelques mots : global, indépendant du mois sélectionné */}
      {isVisible("intro") && <RapportIntro intro={rapport.intro} />}

      {/* Bloc mensuel : onglets puis détail du mois sélectionné */}
      {months.length > 1 && (
        <div className="no-print bg-white border-b border-primary-100">
          <div className="max-w-6xl mx-auto px-6 md:px-12 py-4 flex flex-wrap gap-2">
            {months.map((m) => (
              <button
                key={m.month}
                type="button"
                onClick={() => setActiveMonth(m.month)}
                className={`px-4 py-2 text-sm rounded-full border transition-colors capitalize ${
                  m.month === activeMonth
                    ? "bg-luxury-charcoal text-white border-luxury-charcoal"
                    : "bg-white text-luxury-charcoal border-primary-200 hover:border-primary-300"
                }`}
              >
                {formatMonthLabel(m.month)}
              </button>
            ))}
          </div>
        </div>
      )}
      {isVisible("marketing") && (
        <RapportMarketing
          monthlyBudget={month.monthlyBudget}
          matchingFormsCount={month.matchingFormsCount}
          preselectionCount={month.preselectionCount}
          brokersListingActive={month.brokersListingActive}
          brokersListingCount={month.brokersListingCount}
          contactBaseActive={month.contactBaseActive}
          contactBaseCount={month.contactBaseCount}
          distribution={month.distribution}
          otherMarketingActions={month.otherMarketingActions}
          showKpis={isVisible("marketing.kpis")}
          showDistribution={isVisible("marketing.distribution")}
          showOther={isVisible("marketing.other")}
        />
      )}
      {isVisible("videos") && <RapportVideos videos={videos} />}
      {isVisible("prospection") && (
        <RapportProspection prospectionActions={month.prospectionActions} />
      )}
      {isVisible("actions-a-venir") && (
        <RapportUpcoming upcomingActions={upcomingActions} />
      )}
      {isVisible("similaires") && (
        <RapportMarketState espaceName={rapport.espaceName} pdf={rapport.marketStudyPdf || null} />
      )}
      {isVisible("preconisations") && (
        <RapportRecommendations recommendations={rapport.recommendations} />
      )}
      {isVisible("visites") && (
        <RapportVisites
          visites={visites}
          anonymizeProspects={rapport.anonymizeVisitProspects}
        />
      )}

      <RapportFooter espaceName={rapport.espaceName} />
    </main>
  );
}
