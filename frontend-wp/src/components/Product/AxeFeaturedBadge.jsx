// frontend-wp/src/components/Product/AxeFeaturedBadge.jsx
// ═══════════════════════════════════════════════════════════════════════════
// LA PASTILLE DU PRODUIT MIS EN AVANT
// ═══════════════════════════════════════════════════════════════════════════
// `catalog.php` rend `product.featured` sur les QUATRE actions qui portent des
// produits — `category`, `product`, `search`, `latest` —, comme `sale_state` :
// une pastille « Coup de cœur » a tout son sens dans une grille, c'est même là
// qu'on l'attend.
//
// Deux formes, et deux seulement :
//
//   null              → la fiche n'est pas en vitrine. C'est l'état de la
//                       quasi-totalité du catalogue. On ne rend rien.
//   { label }         → en vitrine. `label` est le texte écrit par le magasin,
//                       ou `null` s'il a laissé le champ vide.
//
// ─── LE LIBELLÉ PAR DÉFAUT VIT ICI, ET NULLE PART AILLEURS ────────────────
// « Coup de cœur » ne s'écrit ni dans PocketBase, ni dans le corps d'export, ni
// dans `catalog.php` : il se décide au SEUL endroit qui l'affiche, c'est-à-dire
// ce fichier. L'écrire en base ferait 3000 fiches portant un texte que personne
// n'a choisi, et le changer un jour demanderait de toutes les réécrire. Même
// raisonnement que l'identifiant d'une vidéo YouTube, dérivé dans
// `AxeProductLinks.jsx`.
//
// Donc : `label` vide veut dire « le défaut », pas « pas de pastille ». Seule
// l'absence de `featured` retire la pastille.
//
// ─── ELLE N'EXCLUT PAS L'AUTRE ────────────────────────────────────────────
// Une guitare soldée PEUT être un coup de cœur — côté PocketApp ce sont deux
// champs distincts, exprès. Une carte porte donc parfois `AxeSaleBadge` ET
// celle-ci ; elles sont bâties sur la même forme (`StockBadge`) pour qu'elles
// ne présentent pas deux vocabulaires visuels côte à côte.
//
// Elle ne dit rien de la publication : `catalog.php` ne sert que les produits
// `published`.

const LIBELLE_PAR_DEFAUT = "Coup de cœur";

// La borne du serveur (`FEATURED_LABEL_MAX`, 40) est respectée à l'écriture.
// Celle-ci est une ceinture : une ligne écrite avant la validation, ou à la
// main dans la base, ne doit pas déformer la carte.
const MAX_AFFICHE = 40;

const TAILLES = {
  sm: { badge: "px-2 py-0.5 text-xs", icone: "w-3 h-3 mr-1" },
  md: { badge: "px-3 py-1 text-sm", icone: "w-4 h-4 mr-1.5" },
};

const AxeFeaturedBadge = ({ featured, size = "sm", className = "" }) => {
  // `null` passe ici, et c'est le chemin le plus fréquent : pas de pastille,
  // pas de cadre vide, pas d'espace réservé.
  if (!featured) return null;

  const brut = typeof featured.label === "string" ? featured.label.trim() : "";
  const libelle = brut === "" ? LIBELLE_PAR_DEFAUT : brut.slice(0, MAX_AFFICHE);

  const taille = TAILLES[size] || TAILLES.sm;

  return (
    <span
      className={`inline-flex items-center rounded-full bg-violet-100 font-medium text-violet-800 ${taille.badge} ${className}`}
    >
      {/* Un cœur, dessiné à même le composant : le site ne charge pas de
          bibliothèque d'icônes pour une pastille, et une image de plus par
          carte coûterait une requête. */}
      <svg
        className={taille.icone}
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M9.653 16.915l-.005-.003-.019-.01a20.759 20.759 0 01-1.162-.682 22.045 22.045 0 01-2.582-1.9C4.045 12.733 2 10.352 2 7.5a4.5 4.5 0 018-2.828A4.5 4.5 0 0118 7.5c0 2.852-2.044 5.233-3.885 6.82a22.049 22.049 0 01-3.744 2.582l-.019.01-.005.003h-.002a.739.739 0 01-.69.001l-.002-.001z" />
      </svg>
      {libelle}
    </span>
  );
};

export default AxeFeaturedBadge;
