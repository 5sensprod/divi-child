import React, { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { Vignette } from "./RaccourcisRayons";
import { vignette } from "../../utils/vignette";
import { fetchFeaturedCategories, fetchOnlineCategories } from "../../services/axeCatalog";


/**
 * Les catégories choisies dans PocketApp pour apparaître sur l'accueil.
 *
 * La sélection est strictement éditoriale (`is_featured`) : aucun classement
 * implicite par volume de produits ne vient décider à la place du commerçant.
 * Si aucune catégorie n'est mise en avant, la section se masque entièrement.
 */
const FeaturedCategoriesSection = () => {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [payload, catalogue] = await Promise.all([
          fetchFeaturedCategories(),
          fetchOnlineCategories().catch(() => ({ categories: [] })),
        ]);
        if (cancelled) return;

        setCategories(
          (payload.categories || []).filter(
            (category) => category.is_featured && category.slug,
          ).map(category => {
            const enfants = catalogue.categories.filter(c => c.parent === category.id && c.image);
            return {
              ...category,
              image: vignette(category) || vignette(enfants.find(c => c.slug === "guitares-basses-guitares-electriques"))
                || vignette(enfants[0]),
            };
          }),
        );
      } catch (error) {
        console.error("Erreur catégories mises en avant:", error);
        if (!cancelled) setCategories([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Cet enrichissement de l'accueil n'est pas bloquant : pas de grand squelette
  // ni de message d'erreur si le catalogue public est momentanément absent.
  if (categories === null || categories.length === 0) return null;

  return (
    <section className="axe-rayons axe-rayons-accueil" aria-labelledby="titre-rayons">
      <div className="container-divi">
        <div className="flex items-center justify-between gap-3">
          <h2 id="titre-rayons" className="text-xl font-bold text-slate-950 md:text-2xl">Nos rayons en vedette</h2>
          <Link to="/shop" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-pink-600 hover:underline">
            Tous les rayons <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <nav className="axe-rayons-liste" aria-label="Rayons en vedette">
          {categories.map(rayon => (
            <Vignette key={rayon.id} rayon={rayon} image={rayon.image}
              titre={rayon.name === "GUITARES & BASSES" ? "Guitares & basses" : rayon.name} />
          ))}
        </nav>
      </div>
    </section>
  );
};

export default FeaturedCategoriesSection;
