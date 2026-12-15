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
 * Les nombres de fois proposés pour un prix : `[]` (trop bas), `[3]`, ou
 * `[3, 4]` — dès `seuils.quatre` le client a le CHOIX entre 3× et 4×.
 * Règle provisoire du propriétaire (16/12/2026), seuils dans la config,
 * bornes incluses.
 */
export function foisPour(prix) {
  const { trois, quatre } = paiementFractionne.seuils;
  if (!(prix >= trois)) return [];
  return prix >= quatre ? [3, 4] : [3];
}

/** « 4 × 37,25 € » ou « 49,68 € puis 2 × 49,66 € ». */
export function texteEcheances({ fois, echeance, premiere }) {
  return premiere === echeance
    ? `${fois} × ${euros(echeance)}`
    : `${euros(premiere)} puis ${fois - 1} × ${euros(echeance)}`;
}
