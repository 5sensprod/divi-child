// src/utils/echeancier.js
// Le calcul des paiements en plusieurs fois, UN SEUL pour tout le site :
// cartes « Votre guitare dès … » et encart de la fiche produit.

import { paiementFractionne } from "../config/paiementFractionne";

export const euros = (centimes) =>
  (centimes / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

/** Échéancier au centime : les échéances égales, l'arrondi sur la première. */
export function echeancier(prix, fois) {
  const total = Math.round(prix * 100);
  const echeance = Math.floor(total / fois);
  return { fois, total, echeance, premiere: total - echeance * (fois - 1) };
}

/**
 * Les nombres de fois proposés pour un prix : `[]` (sous le seuil) ou `[3]`.
 * 3× seulement, dès `seuil` (149 €, borne incluse) — le 4× est retiré le
 * 19/12/2026, décision du propriétaire.
 */
export function foisPour(prix) {
  return prix >= paiementFractionne.seuil ? [paiementFractionne.fois] : [];
}

/** « 3 × 53,00 € » ou « 49,68 € puis 2 × 49,66 € ». */
export function texteEcheances({ fois, echeance, premiere }) {
  return premiere === echeance
    ? `${fois} × ${euros(echeance)}`
    : `${euros(premiere)} puis ${fois - 1} × ${euros(echeance)}`;
}
