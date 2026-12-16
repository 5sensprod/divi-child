import { usePhotoRayon } from "../../hooks/usePhotoRayon";
import { Link } from "react-router-dom";
import { Cable, Drum, Music2 } from "lucide-react";
import "./raccourcisRayons.css";
import { vignette } from "../../utils/vignette";

export function Vignette({ rayon, titre, image, produit, Icone = Music2 }) {
  const { source, echec, chargement } = usePhotoRayon(rayon.slug, image, produit);

  return (
    <Link to={`/categorie-produit/${encodeURIComponent(rayon.slug)}`}>
      <span className={`axe-rayon-photo${chargement ? " squelette-neon-clair" : ""}`}>
        {source ? (
          <img
            key={source}
            className={source === image ? "axe-rayon-ambiance" : "axe-rayon-produit"}
            src={source}
            alt=""
            onError={echec}
          />
        ) : chargement ? null : (
          <Icone aria-hidden="true" size={36} strokeWidth={1.5} />
        )}
      </span>
      <span>{titre}</span>
    </Link>
  );
}

const RAYONS_EN_PLUS = [
  { slug: "violons-2" },
  { slug: "accessoires-percussion", titre: "Percussions", Icone: Drum },
  { slug: "accessoires-divers-2", titre: "Accessoires", Icone: Cable },
];

export default function RaccourcisRayons({ univers, categories, produits = {} }) {
  // La photo du rayon prime, puis celle du sous-rayon de couverture.
  // Les produits de ce même univers sont déjà chargés par AxeShopPage.
  const rayons = univers.filter(u => u.root?.slug && !u.root.parent).map(u => ({
    rayon: u.root,
    titre: u.title,
    Icone: u.icon,
    image: vignette(u.root) || vignette(u.children.find(c => c.parent === u.root.id && c.slug === u.coverSlug)),
    produit: vignette(produits[u.key]?.find(p => p.image)),
  }));
  // Rayons sans univers de la grille, ajoutés à la suite. Les deux derniers
  // de la liste (avec les vents) sont hors de la vue : on défile à droite.
  RAYONS_EN_PLUS.forEach(({ slug, titre, Icone }) => {
    const rayon = categories.find(c => !c.parent && c.slug === slug);
    if (rayon && !rayons.some(r => r.rayon.id === rayon.id)) {
      rayons.push({ rayon, titre: titre || rayon.name, image: vignette(rayon), Icone });
    }
  });
  // Les instruments à vent ferment toujours la rangée.
  const vents = rayons.findIndex(r => r.rayon.slug === "instruments-a-vent");
  if (vents >= 0) rayons.push(...rayons.splice(vents, 1));
  if (!rayons.length) return null;

  return (
    <nav className="axe-rayons" aria-label="Accès direct aux rayons">
      <div className="container-divi">
        <div className="axe-rayons-liste">
          {rayons.map(r => <Vignette key={r.rayon.id} {...r} />)}
        </div>
      </div>
    </nav>
  );
}
