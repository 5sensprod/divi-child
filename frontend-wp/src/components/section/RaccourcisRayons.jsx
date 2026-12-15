import { usePhotoRayon } from "../../hooks/usePhotoRayon";
import { Link } from "react-router-dom";
import { Music2 } from "lucide-react";
import "./raccourcisRayons.css";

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

export default function RaccourcisRayons({ univers, categories, produits = {} }) {
  // La photo du rayon prime, puis celle du sous-rayon de couverture.
  // Les produits de ce même univers sont déjà chargés par AxeShopPage.
  const rayons = univers.filter(u => u.root?.slug && !u.root.parent).map(u => ({
    rayon: u.root,
    titre: u.title,
    Icone: u.icon,
    image: u.root.image || u.children.find(c => c.parent === u.root.id && c.slug === u.coverSlug)?.image,
    produit: produits[u.key]?.find(p => p.image)?.image,
  }));
  const violons = categories.find(c => !c.parent && c.slug === "violons-2");
  if (violons && !rayons.some(r => r.rayon.id === violons.id)) {
    rayons.push({ rayon: violons, titre: violons.name, image: violons.image });
  }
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
