// src/components/Product/AxePlusieursFois.jsx
// ═══════════════════════════════════════════════════════════════════════════
// L'ENCART « 3 OU 4× SANS FRAIS » DE LA FICHE PRODUIT
// ═══════════════════════════════════════════════════════════════════════════
// Calculé sur le prix ACTUEL de l'article (promo en cours comprise, jugée par
// le serveur) : 3× dès 100 €, et dès 149 € le choix entre 3× et 4× —
// `foisPour`, règle unique dans utils/echeancier.js. Sous 100 €, rien.
// Mention obligatoire de la publicité pour un crédit (config).

import { CreditCard } from "lucide-react";

import { paiementFractionne } from "../../config/paiementFractionne";
import { prixActuel } from "../../hooks/usePassCulture";
import { echeancier, euros, foisPour, texteEcheances } from "../../utils/echeancier";

export default function AxePlusieursFois({ product }) {
  const prix = prixActuel(product);
  const options = foisPour(prix);
  if (!options.length) return null;
  const plans = options.map((fois) => echeancier(prix, fois));

  return (
    <div className="flex max-w-md items-start gap-3 rounded-xl border border-cyan-300/40 bg-white/5 px-4 py-3 shadow-[0_0_18px_#31d1ff1f]">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cyan-300/60 bg-cyan-400/10 text-cyan-100">
        <CreditCard size={17} aria-hidden="true" />
      </span>
      <div className="min-w-0 text-sm leading-snug text-slate-200">
        <p className="font-semibold text-white">
          Payez en {options.join(" ou ")} fois sans frais, en magasin
        </p>
        <ul className="mt-1 space-y-0.5">
          {plans.map((plan) => (
            <li key={plan.fois}>
              <strong className="text-base text-white">
                {plan.fois} × {euros(plan.echeance)}
              </strong>
              {plan.premiere !== plan.echeance && (
                <span className="text-slate-300"> ({texteEcheances(plan)})</span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-1 text-[11px] text-slate-400">{paiementFractionne.mentionLegale}</p>
      </div>
    </div>
  );
}
