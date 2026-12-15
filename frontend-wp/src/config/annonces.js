// Dates facultatives au format AAAA-MM-JJ, incluses, heure de Paris.
// Laisser debut et fin vides pour une diffusion permanente.
export const annonces = [
  { id: "atelier", texte: "Atelier · Réparations et réglages", debut: "", fin: "" },
  // Montants vérifiés le 16/12/2026 (service-public.gouv.fr, A18775) : à
  // changer avec `plafond` de config/passCulture.js si l'État les change.
  {
    id: "culture",
    texte: "Pass Culture accepté en magasin · 150 € à 18 ans, 50 € à 17 ans",
    debut: "",
    fin: "",
  },
  {
    id: "promotions",
    texte: "{nombre} promotions en cours",
    singulier: "{nombre} promotion en cours",
    debut: "",
    fin: "",
  },
];
