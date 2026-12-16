// src/components/section/VitrineSection.jsx
// ═══════════════════════════════════════════════════════════════════════════
// UNE RANGÉE DÉFILANTE DE PRODUITS : « NOUVEAUTÉS » OU « COUPS DE CŒUR »
// ═══════════════════════════════════════════════════════════════════════════
// Posée dans le corps des pages (accueil, boutique) : les produits se voient
// sans geste, là où le panneau du header (`VitrinePanneau`) demande un survol.
// Même source et même cache (`useVitrine`) — une visite ne lit chaque vitrine
// qu'une fois, header et pages confondus.
//
// Défilement natif (doigt, molette, pavé) avec accroche par carte ; deux
// flèches en plus sur desktop. Vide — aucun produit en avant, ou action pas
// encore déposée sur le serveur —, la section ne rend RIEN : pas de titre
// au-dessus d'un trou.

import { useLectureAuto } from "../../hooks/useLectureAuto";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Heart, Sparkles } from "lucide-react";

import AxeConditionBadge from "../Product/AxeConditionBadge";
import AxePrice from "../Product/AxePrice";
import AxeProductImage from "../Product/AxeProductImage";
import AxeFeaturedBadge from "../Product/AxeFeaturedBadge";
import AxeSaleBadge from "../Product/AxeSaleBadge";
import { VITRINES, useVitrine } from "../../hooks/useVitrine";

const ICONES = { nouveautes: Sparkles, coupsDeCoeur: Heart };

const LARGEUR_CARTE = "w-44 sm:w-52";

// `carre` : cadre sans coins arrondis, pour les encarts de la nouvelle
// direction artistique (Pass Culture). Les vitrines gardent leur carte.
export const CarteVitrine = ({ produit, carre = false }) => (
  <Link
    to={`/produit/${produit.slug || produit.id}`}
    className={`group flex ${LARGEUR_CARTE} shrink-0 snap-start flex-col overflow-hidden ${carre ? "rounded-none" : "rounded-xl"} border border-gray-200 bg-white transition-shadow hover:shadow-lg`}
  >
    <div className="relative flex h-40 items-center justify-center bg-white sm:h-48">
      <AxeProductImage src={produit.image} thumbs={produit.thumbs} taille={192} alt={produit.title} />
      <div className="absolute left-2 top-2 flex flex-col items-start gap-1">
        <AxeConditionBadge state={produit.commercial_state} />
        <AxeSaleBadge state={produit.sale_state} />
        <AxeFeaturedBadge featured={produit.featured} />
      </div>
    </div>
    <div className="flex flex-1 flex-col gap-0.5 border-t border-gray-100 p-3">
      {produit.brand && (
        <span className="text-[11px] uppercase tracking-wide text-gray-500">
          {produit.brand.name}
        </span>
      )}
      <span
        className="line-clamp-2 text-sm font-medium leading-snug text-gray-800 group-hover:text-pink-600"
        title={produit.title}
      >
        {produit.title}
      </span>
      <div className="mt-auto pt-2">
        <AxePrice product={produit} size="sm" />
      </div>
    </div>
  </Link>
);

const Fleche = ({ sens, onClick }) => {
  const Icone = sens < 0 ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={sens < 0 ? "Produits précédents" : "Produits suivants"}
      className="hidden h-9 w-9 items-center justify-center rounded-full border border-gray-300 bg-white text-gray-700 transition-colors hover:border-pink-400 hover:text-pink-600 md:flex"
    >
      <Icone className="h-5 w-5" />
    </button>
  );
};

const VitrineSection = ({ id, className = "bg-white", lectureAutomatique = true }) => {
  const vitrine = VITRINES[id];
  const Icone = ICONES[id];
  const produits = useVitrine(id);
  const rangee = useRef(null);

  const auto = useLectureAuto(() => {
    const el = rangee.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const fin = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
    const pas = el.children[1].offsetLeft - el.children[0].offsetLeft;
    el.scrollTo({ left: fin ? 0 : el.scrollLeft + pas, behavior: "smooth" });
  }, 3500, lectureAutomatique && Boolean(produits?.length > 1));

  if (produits !== null && produits.length === 0) return null;

  const defiler = (sens) => {
    const el = rangee.current;
    if (el) el.scrollBy({ left: sens * el.clientWidth * 0.8, behavior: auto.reduit ? "instant" : "smooth" });
  };

  return (
    <section className={`py-10 ${className}`} aria-labelledby={`vitrine-${id}`}>
      <div className="container-divi">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2
              id={`vitrine-${id}`}
              className="flex items-center gap-2 text-2xl font-bold text-gray-950"
            >
              <Icone className="h-6 w-6 text-pink-600" aria-hidden="true" />
              {vitrine.titre}
            </h2>
            <p className="mt-1 text-sm text-gray-500">{vitrine.sousTitre}</p>
          </div>
          <div className="flex items-center gap-2">
            {auto.bouton(vitrine.titre)}
            <Fleche sens={-1} onClick={() => defiler(-1)} />
            <Fleche sens={1} onClick={() => defiler(1)} />
          </div>
        </div>

        <div
          ref={el => { rangee.current = el; auto.ref.current = el; }}
          {...auto.interactions}
          // Barre de défilement masquée : flèches sur desktop, doigt sur
          // mobile, molette et pavé partout. La rangée reste défilante.
          className="vitrine-piste -mx-3 sm:-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-3 sm:scroll-px-4 px-3 sm:px-4 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {produits === null
            ? Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  className={`h-72 ${LARGEUR_CARTE} shrink-0 rounded-xl squelette-neon-clair`}
                />
              ))
            : produits.map((produit) => (
                <CarteVitrine key={produit.id} produit={produit} />
              ))}
        </div>
      </div>
    </section>
  );
};

export default VitrineSection;
