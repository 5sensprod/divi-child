// src/components/section/AvantagesMagasin.jsx
// ═══════════════════════════════════════════════════════════════════════════
// « EN MAGASIN » : LE BANDEAU GÉNÉRAL DU BAS DES FICHES PRODUIT
// ═══════════════════════════════════════════════════════════════════════════
// Les mêmes informations pour TOUTES les fiches, juste avant le pied de page :
// la fiche ne dit rien d'un article en particulier (décision du propriétaire,
// 16 décembre 2026 — pas de pastille pass Culture ni de mensualité sur la
// fiche elle-même).
//
// Rien n'est inventé : ce sont les colonnes « Services » et « Paiement » du
// footer, et les montants du pass vérifiés dans config/passCulture.js.
// Le 3× sans frais dès 149 € porte la mention d'usage du crédit (config).

import { CreditCard, MessageCircle, Ticket, Wrench } from "lucide-react";

import { paiementFractionne } from "../../config/paiementFractionne";

const AVANTAGES = [
  {
    id: "pass",
    Icone: Ticket,
    titre: "Pass Culture accepté",
    texte: "150 € à 18 ans, 50 € à 17 ans, jusqu’à la veille de vos 21 ans.",
  },
  {
    id: "paiement",
    Icone: CreditCard,
    titre: "3× sans frais dès 149 €",
    texte: `Paiement en 3 fois en magasin. Renseignez-vous au comptoir. ${paiementFractionne.mentionLegale}`,
  },
  {
    id: "essais",
    Icone: MessageCircle,
    titre: "Essais et conseils",
    texte: "Essayez en magasin, conseillés par des musiciens.",
  },
  {
    id: "atelier",
    Icone: Wrench,
    titre: "Atelier",
    texte: "Réglages, réparations et reprise de votre instrument.",
  },
];

export default function AvantagesMagasin() {
  return (
    <section
      aria-labelledby="avantages-magasin"
      className="relative overflow-hidden bg-[#0b1024] py-8 text-white"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_0%_0%,#ff3fd126,transparent_45%),radial-gradient(ellipse_at_100%_100%,#31d1ff26,transparent_50%)]" />
      <div className="container-divi relative">
        <h2 id="avantages-magasin" className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
          En magasin, à Châlons-en-Champagne
        </h2>
        <ul className="-mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {AVANTAGES.map(({ id, Icone, titre, texte }) => (
            <li
              key={id}
              className="flex w-64 shrink-0 snap-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 shadow-[0_0_18px_#ff3fd114] sm:w-auto"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-pink-400/60 bg-pink-500/15 text-pink-200 shadow-[0_0_14px_#ff3fd133]">
                <Icone size={19} aria-hidden="true" />
              </span>
              <span>
                <strong className="block text-[15px] font-semibold">{titre}</strong>
                <span className="mt-0.5 block text-sm leading-5 text-slate-300">{texte}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
