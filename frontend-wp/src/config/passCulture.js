// src/config/passCulture.js
// ═══════════════════════════════════════════════════════════════════════════
// LES ARTICLES « PASS CULTURE » — diapositive du carrousel et mention de la fiche
// ═══════════════════════════════════════════════════════════════════════════
// Montants vérifiés le 16 décembre 2026 sur les sources officielles :
//   https://www.service-public.gouv.fr/particuliers/actualites/A18775
//   https://www.service-public.gouv.fr/particuliers/vosdroits/F34959
// — 50 € à 17 ans, 150 € à 18 ans, utilisables jusqu'à la veille des 21 ans,
// instruments de musique éligibles. Et le crédit ne se COMPLÈTE pas par un
// autre moyen de paiement (ministère de la Culture, étude CE-2026-1) : un
// article plus cher que le pass ne s'achète pas avec lui. D'où le plafond.
// Si l'État change les montants, changer `plafond` ET le texte de l'encart.
//
// POUR METTRE LA LISTE À JOUR : copier ici la partie de l'adresse après
// /produit/. Un article n'est affiché que s'il est en ligne, avec photo, en
// stock, et si son prix actuel (promo comprise) est au plus `plafond` — un
// article qui passe au-dessus, ou en rupture, disparaît tout seul.
// N'y mettre que des articles que le magasin propose réellement sur
// l'application pass Culture (passculture.pro) : c'est là que le jeune réserve.
export const passCulture = {
  plafond: 150,
  produits: [
    "prodipe-primera-4-4-son-chaud-jouabilite-facile",
    "st-100-type-strat-sunburst",
    "ampli-mooer-hornet-white-15w",
    "shure-sse-sm58-lce",
    "clavier-61-touches-casio-cts100-noir",
    "st-usb-lanen-micro-prodipe-studio-usb",
    "guitare-prodipe-3-4",
    "guitare-classique-prodipe-primera-1-2",
  ],
};
