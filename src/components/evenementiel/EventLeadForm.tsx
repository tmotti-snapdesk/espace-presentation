"use client";

import { useState } from "react";
import { motion } from "framer-motion";

type RequestType = "devis" | "visite";

const REQUEST_LABELS: Record<RequestType, string> = {
  devis: "Demander un devis",
  visite: "Visiter le lieu",
};

interface EventLeadFormProps {
  espaceName: string;
  espaceSlug: string;
  usages: string[];
}

const inputClass =
  "w-full px-5 py-4 bg-white border border-primary-200 rounded-lg focus:outline-none focus:border-luxury-gold transition-colors text-sm";

export default function EventLeadForm({ espaceName, espaceSlug, usages }: EventLeadFormProps) {
  const [requestType, setRequestType] = useState<RequestType>("devis");
  const [form, setForm] = useState({ email: "", company: "", usage: "", date: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    // Seuls email et entreprise partent dans les champs HubSpot (le champ
    // « projet de bureau » est une liste fermée) ; le détail de la demande
    // est porté par le nom d'espace, conservé dans la sauvegarde Blob et
    // dans le nom de page transmis à HubSpot.
    const details = [
      REQUEST_LABELS[requestType],
      form.usage,
      form.date && `date souhaitée : ${form.date}`,
    ]
      .filter(Boolean)
      .join(" · ");

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          company: form.company,
          espaceName: `${espaceName} (événementiel) — ${details}`,
          espaceSlug,
          source: window.location.href,
          utm: window.location.search,
          createdAt: new Date().toISOString(),
        }),
      });
      if (!res.ok) throw new Error("Erreur lors de l'envoi");
      setIsSubmitted(true);
    } catch {
      setError("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <motion.div className="text-center py-8" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-luxury-gold flex items-center justify-center">
          <span className="text-white text-2xl">&#10003;</span>
        </div>
        <h3 className="font-serif text-2xl text-luxury-charcoal mb-3">Merci !</h3>
        <p className="text-luxury-charcoal/80 font-light">
          {requestType === "visite"
            ? "Nous revenons vers vous rapidement pour organiser la visite."
            : "Nous revenons vers vous rapidement avec une proposition."}
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(Object.keys(REQUEST_LABELS) as RequestType[]).map((type) => {
          const active = requestType === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => setRequestType(type)}
              aria-pressed={active}
              className={`px-5 py-4 border-[2.5px] rounded-full text-sm font-bold uppercase tracking-[0.06em] transition-colors ${
                active
                  ? "border-luxury-gold bg-luxury-gold text-white"
                  : "border-luxury-gold bg-transparent text-primary-950 hover:bg-luxury-gold hover:text-white"
              }`}
            >
              {REQUEST_LABELS[type]}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <select
          value={form.usage}
          onChange={(e) => setForm((f) => ({ ...f, usage: e.target.value }))}
          className={`${inputClass} ${form.usage ? "" : "text-luxury-muted"}`}
          aria-label="Type d'événement"
        >
          <option value="">Type d&apos;événement</option>
          {usages.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
          <option value="Autre">Autre</option>
        </select>
        <input
          type="text"
          value={form.date}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          className={inputClass}
          placeholder="Date(s) souhaitée(s)"
          aria-label="Date(s) souhaitée(s)"
        />
      </div>

      <input
        type="email"
        required
        value={form.email}
        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
        className={inputClass}
        placeholder="Email professionnel *"
        aria-label="Email professionnel"
      />
      <input
        type="text"
        required
        value={form.company}
        onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
        className={inputClass}
        placeholder="Entreprise *"
        aria-label="Entreprise"
      />

      {error && <p className="text-red-500 text-sm text-center">{error}</p>}

      <button
        type="submit"
        disabled={isSubmitting}
        className={`w-full px-8 py-5 bg-luxury-gold text-white text-sm uppercase tracking-[0.06em] font-bold rounded-full transition-colors hover:bg-luxury-gold-dark ${
          isSubmitting ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        {isSubmitting ? "Envoi en cours..." : REQUEST_LABELS[requestType]}
      </button>
    </form>
  );
}
