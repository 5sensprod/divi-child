// src/components/section/CartesPlusieursFois.jsx
// ═══════════════════════════════════════════════════════════════════════════
// « VOTRE GUITARE DÈS … € PAR MOIS » — trois cartes illustrées, 3 ou 4× sans frais
// ═══════════════════════════════════════════════════════════════════════════
// Le montant n'est JAMAIS écrit à la main : pour chaque carte, le moins cher
// des `candidats` de config/paiementFractionne.js qui tient aujourd'hui (en
// ligne, photo, en stock), divisé en `fois` échéances sans frais. La carte
// montre l'article qui sert d'exemple et son échéancier exact ; la mention
// obligatoire de la publicité pour un crédit est sous les cartes.
// Sans aucun article qui tient, la carte disparaît ; sans carte, la section.

import { Link } from "react-router-dom";
import { ArrowRight, CreditCard } from "lucide-react";

import { paiementFractionne } from "../../config/paiementFractionne";
import { prixActuel, tientFractionne, useListe } from "../../hooks/usePassCulture";

const euros = (centimes) =>
  (centimes / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

/** Échéancier au centime : les échéances égales, l'arrondi sur la première. */
function echeancier(prix, fois) {
  const total = Math.round(prix * 100);
  const echeance = Math.floor(total / fois);
  return { total, echeance, premiere: total - echeance * (fois - 1) };
}

function Carte({ carte }) {
  const produits = useListe(`fois-${carte.id}`, carte.candidats, tientFractionne);
  if (produits === null) {
    return <li className="squelette-neon h-[188px] rounded-2xl" aria-hidden="true" />;
  }
  const exemple = [...produits].sort((a, b) => prixActuel(a) - prixActuel(b))[0];
  if (!exemple) return null;

  const { fois } = paiementFractionne;
  const { total, echeance, premiere } = echeancier(prixActuel(exemple), fois);

  return (
    <li>
      <Link
        to={`/produit/${exemple.slug}`}
        className="group relative flex h-full items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-[linear-gradient(135deg,#2a0f3a,#0d1630_55%,#0b3a4a)] p-4 text-white shadow-[0_0_22px_#ff3fd11f] transition hover:border-pink-400/70 hover:shadow-[0_0_28px_#ff3fd140]"
      >
        <span className="grid h-36 w-36 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-2 sm:h-40 sm:w-40">
          <img
            src={exemple.image}
            alt=""
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/60 bg-cyan-400/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-cyan-100">
            <CreditCard size={13} aria-hidden="true" /> {fois}× sans frais
          </span>
          <span className="mt-2 block text-lg font-bold leading-tight">{carte.titre}</span>
          <span className="block text-sm text-slate-300">dès</span>
          <span className="block text-3xl font-extrabold leading-none text-pink-300 drop-shadow-[0_0_10px_#ff3fd166]">
            {euros(echeance)}
            <span className="ml-1 text-base font-semibold text-white">/ mois</span>
          </span>
          <span className="mt-2 block text-xs leading-snug text-slate-300">
            Exemple : {exemple.title} à {euros(total)}, payé en {fois} fois
            {premiere === echeance
              ? ` : ${fois} × ${euros(echeance)}.`
              : ` : ${euros(premiere)} puis ${fois - 1} × ${euros(echeance)}.`}
          </span>
          <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-cyan-200 group-hover:text-white">
            Voir l’instrument <ArrowRight size={15} aria-hidden="true" />
          </span>
        </span>
      </Link>
    </li>
  );
}

export default function CartesPlusieursFois({ className = "" }) {
  return (
    <section aria-labelledby="plusieurs-fois" className={`bg-[#0b1024] py-10 ${className}`}>
      <div className="container-divi">
        <h2 id="plusieurs-fois" className="mb-1 text-2xl font-bold text-white">
          Payez en 3 ou 4 fois sans frais
        </h2>
        <p className="mb-6 text-sm text-slate-300">En magasin, conditions et modalités au comptoir.</p>
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {paiementFractionne.cartes.map((carte) => (
            <Carte key={carte.id} carte={carte} />
          ))}
        </ul>
        <p className="mt-4 text-xs text-slate-400">{paiementFractionne.mentionLegale}</p>
      </div>
    </section>
  );
}
