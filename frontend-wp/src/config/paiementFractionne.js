// src/config/paiementFractionne.js
// ═══════════════════════════════════════════════════════════════════════════
// LE PAIEMENT EN 3× SANS FRAIS, DÈS 149 € — EN MAGASIN
// ═══════════════════════════════════════════════════════════════════════════
// Des instruments phares, assez chers pour que l'étalement ait un sens. Un
// article n'est montré que s'il est en ligne, avec photo et en stock.
//
// Les mensualités sont calculées depuis le prix réel (utils/echeancier.js),
// sur le seuil du propriétaire (`seuil`, plus bas).
// Le 4× est RETIRÉ le 19/12/2026 (décision du propriétaire) : 3× seulement,
// à partir de 149 €. Un article sous le seuil n'est annoncé nulle part.
// Toute annonce du 3× porte `mentionLegale`, mot pour mot celle que le
// propriétaire a choisie le 19/12/2026 (mention d'usage du crédit à la
// consommation). Ne pas annoncer le 3× sans elle.
//
// POUR METTRE LA LISTE À JOUR : copier ici la partie de l'adresse après
// /produit/.
export const paiementFractionne = {
  produits: [
    "casio-cdp-s110-piano-numerique-portable-88-touches-ponderees",
    "bundle-piano-numerique-casio-cdp110",
    "nux-dm110-batterie-electronique-jouez-immediatement",
    "mnu-ac25",
    "ora-cr20rt",
  ],
  texte: "Réglez-le en 3 fois sans frais, en magasin, dès 149 €. Conditions et modalités au comptoir.",
  // Cartes « Votre guitare dès … € par mois » (accueil et boutique). Pour
  // chaque carte, le PLUS BAS prix parmi `candidats` (en ligne, photo, en
  // stock) donne la mensualité : prix ÷ 3, sans frais, au centime près. Le
  // chiffre suit donc le catalogue — jamais un montant rond posé à la main.
  // Ajouter un article moins cher à `candidats` fait baisser le « dès ».
  fois: 3,
  // 3× sans frais à partir de 149 € (pas 150), borne incluse. Rien en dessous :
  // ni encart sur la fiche, ni carte, ni diapositive.
  seuil: 149,
  mentionLegale: "Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager.",
  cartes: [
    {
      id: "guitare",
      titre: "Votre guitare",
      rayon: "guitares-basses",
      candidats: [
        "guitare-prodipe-3-4",
        "guitare-classique-prodipe-primera-1-2",
        "guitare-classique-4-4-admira-paloma",
        "prodipe-primera-4-4-son-chaud-jouabilite-facile",
        "st-100-type-strat-sunburst",
      ],
    },
    {
      id: "piano",
      titre: "Votre piano numérique",
      rayon: "piano-numerique",
      candidats: [
        "casio-cdp-s110-piano-numerique-portable-88-touches-ponderees",
        "casio-cdp-s110-piano-numerique-portable-88-touches",
        "bundle-piano-numerique-casio-cdp110",
      ],
    },
    {
      id: "batterie",
      titre: "Votre batterie",
      rayon: "batterie-percussion",
      candidats: [
        "batterie-enfant-junior-16-avec-siege-rouge",
        "nux-dm110-batterie-electronique-jouez-immediatement",
        "pnu-dm-210",
      ],
    },
  ],
};
