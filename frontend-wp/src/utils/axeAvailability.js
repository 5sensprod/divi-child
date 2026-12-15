// frontend-wp/src/utils/axeAvailability.js
// ═══════════════════════════════════════════════════════════════════════════
// CE QUE LE SITE DIT QUAND LE STOCK EST À ZÉRO
// ═══════════════════════════════════════════════════════════════════════════
// `catalog.php` rend `product.availability` sur les QUATRE actions qui portent
// des produits, en deux formes seulement :
//
//   null        → rien à dire : le produit est en stock, OU le magasin n'a rien
//                 écrit. Dans les deux cas on affiche le comportement habituel.
//   { label }   → le stock neuf est à zéro et le magasin a écrit un message :
//                 « Sur commande », « Livraison prochaine »…
//
// C'est le SERVEUR qui juge « stock à zéro » (`server/lib/availability.php`) :
// un message écrit sur une fiche à 12 unités n'arrive jamais ici. Ce fichier ne
// recompare donc pas le stock — il choisit seulement le mot.
//
// ─── LE MOT PAR DÉFAUT VIT ICI, ET NULLE PART AILLEURS ────────────────────
// « Réappro » ne s'écrit ni dans PocketBase, ni dans le corps d'export, ni dans
// `catalog.php` : il se décide au SEUL endroit qui l'affiche, c'est-à-dire ce
// fichier. Même raisonnement que « Coup de cœur » (`AxeFeaturedBadge.jsx`) :
// l'écrire en base ferait 3000 fiches portant un texte que personne n'a choisi.

export const LIBELLE_REAPPRO = "Réappro";

// La borne du serveur (`AVAILABILITY_LABEL_MAX`, 60) est respectée à l'écriture.
// Celle-ci est une ceinture : une ligne écrite à la main dans la base ne doit
// pas déformer la carte.
const MAX_AFFICHE = 60;

/**
 * Le mot à afficher pour un produit dont le stock est à zéro ou moins.
 *
 * À n'appeler que dans la branche « pas en stock » : la fonction ne juge pas
 * le stock, elle choisit entre le message du magasin et le défaut du site.
 */
export function libelleRupture(product) {
  const brut =
    typeof product?.availability?.label === "string"
      ? product.availability.label.trim()
      : "";
  return brut === "" ? LIBELLE_REAPPRO : brut.slice(0, MAX_AFFICHE);
}
