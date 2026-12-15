// src/config/paiementFractionne.js
// ═══════════════════════════════════════════════════════════════════════════
// LA DIAPOSITIVE « 3 OU 4× SANS FRAIS » DU CARROUSEL DE LA BOUTIQUE
// ═══════════════════════════════════════════════════════════════════════════
// Des instruments phares, assez chers pour que l'étalement ait un sens. Un
// article n'est montré que s'il est en ligne, avec photo et en stock.
//
// ⚠️ AUCUNE MENSUALITÉ N'EST AFFICHÉE, et c'est voulu : le magasin n'a pas
// encore donné ses conditions (organisme, montant minimum et maximum, 3× ou
// 4× selon le montant). Et depuis le 20/11/2026, le paiement fractionné par
// un organisme relève du crédit à la consommation (service-public.gouv.fr,
// A18451) : sa publicité doit porter `mentionLegale`. Quand les conditions
// seront connues, on pourra calculer la mensualité depuis le prix réel.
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
  texte: "Réglez-le en 3 ou 4 fois sans frais, en magasin. Conditions et modalités au comptoir.",
  // Mot pour mot, service-public.gouv.fr A18451 (relu le 16/12/2026).
  mentionLegale: "Attention ! Un crédit coûte de l’argent et doit être remboursé.",
  // Cartes « Votre guitare dès … € par mois » (accueil et boutique). Pour
  // chaque carte, le PLUS BAS prix parmi `candidats` (en ligne, photo, en
  // stock) donne la mensualité : prix ÷ 4, sans frais, au centime près. Le
  // chiffre suit donc le catalogue — jamais un montant rond posé à la main.
  // Ajouter un article moins cher à `candidats` fait baisser le « dès ».
  fois: 4,
  // Fiche produit (règle PROVISOIRE du propriétaire, 16/12/2026, « on
  // affinera plus tard ») : 3× sans frais à partir de `trois` €, et dès
  // `quatre` € (149 €, pas 150) le CHOIX entre 3× et 4×. Rien en dessous.
  seuils: { trois: 100, quatre: 149 },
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
