// frontend-wp/src/components/Product/AxeConditionBadge.jsx
// ═══════════════════════════════════════════════════════════════════════════
// LA PASTILLE D'ÉTAT COMMERCIAL — ce que l'objet EST
// ═══════════════════════════════════════════════════════════════════════════
// `catalog.php` rend `product.commercial_state` sur les QUATRE actions qui
// portent des produits — `category`, `product`, `search`, `latest` —, comme
// `sale_state` et `featured`.
//
// Trois valeurs, TOUJOURS une chaîne, jamais `null`, jamais absente :
//
//   ""         → neuf. C'est l'ÉTAT ORDINAIRE de la quasi-totalité du
//                catalogue, pas une donnée manquante. On ne rend rien — le
//                neuf est la norme, il n'a pas à s'annoncer.
//   "used"     → occasion.
//   "rental"   → location.
//
// ─── CE N'EST PAS `sale_state`, ET ELLES COHABITENT ───────────────────────
// `AxeSaleBadge` dit l'OPÉRATION en cours sur l'objet (soldé, en promotion) ;
// celle-ci dit ce que l'objet EST. Une guitare d'occasion soldée est un cas
// ordinaire en magasin, et sa carte porte alors ses DEUX pastilles — plus celle
// de la vitrine si le magasin l'a mise en avant. C'est précisément pourquoi ce
// sont deux champs côté PocketApp et non deux valeurs d'un même select : un
// select mono-valeur rendrait ce cas inexprimable.
//
// ─── ELLE N'A PAS DE PÉRIODE ──────────────────────────────────────────────
// Contrairement à la promo, ce que l'objet EST n'expire pas : le serveur ne
// date rien ici, et il n'y a donc aucun « hors période » à traiter.
//
// Elle ne dit rien de la publication : `catalog.php` ne sert que les produits
// `published`.
//
// La forme est celle de `AxeSaleBadge` — pastille arrondie, fond clair, texte
// foncé, point de couleur — pour qu'une carte qui porte les deux ne présente
// pas deux vocabulaires visuels.

const ETATS = {
  used: {
    label: "Occasion",
    bgColor: "bg-teal-100",
    textColor: "text-teal-800",
    dotColor: "bg-teal-500",
  },
  rental: {
    label: "Location",
    bgColor: "bg-sky-100",
    textColor: "text-sky-800",
    dotColor: "bg-sky-500",
  },
};

const TAILLES = {
  sm: { badge: "px-2 py-0.5 text-xs", dot: "w-1.5 h-1.5 mr-1" },
  md: { badge: "px-3 py-1 text-sm", dot: "w-2 h-2 mr-2" },
};

const AxeConditionBadge = ({ state, size = "sm", className = "" }) => {
  // `""` passe ici, et c'est le chemin le plus fréquent : pas de pastille,
  // pas de cadre vide, pas d'espace réservé.
  const etat = ETATS[state];
  if (!etat) return null;

  const taille = TAILLES[size] || TAILLES.sm;

  return (
    <span
      className={`inline-flex items-center rounded-full font-medium ${etat.bgColor} ${etat.textColor} ${taille.badge} ${className}`}
    >
      <span
        className={`rounded-full ${etat.dotColor} ${taille.dot}`}
        aria-hidden="true"
      />
      {etat.label}
    </span>
  );
};

export default AxeConditionBadge;
