// src/components/navigation/VitrineProduits.jsx
// ═══════════════════════════════════════════════════════════════════════════
// UNE VITRINE DE PRODUITS DANS LE HEADER
// ═══════════════════════════════════════════════════════════════════════════
// Deux formes du même contenu :
//   - `VitrinePanneau` : le panneau du desktop, déroulé sous le header au survol
//     de « Nouveautés » ou « Coups de cœur » (`HeaderTopBar`) ;
//   - `VitrineRangee`  : une rangée qui défile horizontalement, dans le menu
//     mobile.
//
// Les cartes reprennent les composants des grilles du catalogue
// (`AxeProductImage`, `AxePrice`, `AxeFeaturedBadge`, `AxeSaleBadge`) : un prix
// ou une pastille s'affiche ici exactement comme sur la page catégorie.

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import AxeConditionBadge from "../Product/AxeConditionBadge";
import AxePrice from "../Product/AxePrice";
import AxeProductImage from "../Product/AxeProductImage";
import AxeFeaturedBadge from "../Product/AxeFeaturedBadge";
import AxeSaleBadge from "../Product/AxeSaleBadge";
import { VITRINES, useVitrine } from "../../hooks/useVitrine";

const lienProduit = (produit) => `/produit/${produit.slug || produit.id}`;

const CarteProduit = ({ produit, onClick, compacte = false, className = "" }) => (
  <Link
    to={lienProduit(produit)}
    onClick={onClick}
    className={`group flex flex-col overflow-hidden rounded-lg border border-white/10 bg-white/5 transition-colors hover:border-pink-400/60 hover:bg-white/10 ${
      compacte ? "w-36 shrink-0" : ""
    } ${className}`}
  >
    {/* Hauteur FIXE, pas carrée : un panneau de header ne doit pas couvrir
        l'écran — en carré, à 1200 px, une rangée de quatre en prenait 450. */}
    <div className="relative flex h-28 items-center justify-center bg-white xl:h-32">
      <AxeProductImage src={produit.image} thumbs={produit.thumbs} taille={128} alt={produit.title} />
      <div className="absolute left-1.5 top-1.5 flex flex-col items-start gap-1">
        <AxeConditionBadge state={produit.commercial_state} />
        <AxeSaleBadge state={produit.sale_state} />
        <AxeFeaturedBadge featured={produit.featured} />
      </div>
    </div>

    <div className="flex flex-1 flex-col gap-0.5 p-2.5">
      {produit.brand && (
        <span className="text-[11px] uppercase tracking-wide text-white/50">
          {produit.brand.name}
        </span>
      )}
      <span
        className="line-clamp-2 text-xs font-medium leading-snug text-white/90 group-hover:text-pink-200"
        title={produit.title}
      >
        {produit.title}
      </span>
      <div className="mt-auto pt-1.5">
        <AxePrice product={produit} size="sm" priceClassName="text-white" />
      </div>
    </div>
  </Link>
);

const Squelettes = ({ nombre, compacte }) =>
  Array.from({ length: nombre }, (_, i) => (
    <div
      key={i}
      className={`rounded-lg squelette-neon ${
        compacte ? "h-52 w-36 shrink-0" : "h-52"
      }`}
    />
  ));

/** Le panneau du desktop, posé sous le header. */
export const VitrinePanneau = ({ id, onClose, onMouseEnter }) => {
  const vitrine = VITRINES[id];
  const produits = useVitrine(id);

  return (
    <div
      id="vitrine-panneau"
      onKeyDown={(e) => {
        if (e.key === "Escape") document.querySelector("nav [data-vitrine][aria-expanded=true]")?.focus();
      }}
      onBlur={e => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) onClose();
      }}
      onMouseEnter={onMouseEnter}
      className="absolute left-0 right-0 top-full z-dropdown animate-slide-down border-y border-white/10 bg-gray-900/95 shadow-2xl backdrop-blur-md"
    >
      <div className="container-divi py-5">
        <div className="mb-4 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
          <div>
            <h2 className="text-base font-semibold text-pink-300">
              {vitrine.titre}
            </h2>
            <p className="text-xs text-white/60">{vitrine.sousTitre}</p>
          </div>
          <Link
            to="/shop"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-xs font-medium text-pink-300/80 transition-colors hover:text-pink-300"
          >
            Toute la boutique <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* UNE rangée : six cartes en dessous de 1280 px, huit au-delà. */}
        <div className="grid grid-cols-6 gap-3 xl:grid-cols-8">
          {produits === null ? (
            <Squelettes nombre={6} />
          ) : (
            produits.slice(0, 8).map((produit, rang) => (
              <CarteProduit
                key={produit.id}
                produit={produit}
                onClick={onClose}
                className={rang >= 6 ? "hidden xl:flex" : ""}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/** Une rangée défilante, pour le menu mobile. Rien si la vitrine est vide. */
export const VitrineRangee = ({ id, onClose }) => {
  const vitrine = VITRINES[id];
  const produits = useVitrine(id);

  if (produits !== null && produits.length === 0) return null;

  return (
    <section className="mb-5">
      <h2 className="mb-2 text-sm font-semibold text-pink-300">
        {vitrine.titre}
      </h2>
      <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2">
        {produits === null ? (
          <Squelettes nombre={3} compacte />
        ) : (
          produits.map((produit) => (
            <CarteProduit
              key={produit.id}
              produit={produit}
              onClick={onClose}
              compacte
            />
          ))
        )}
      </div>
    </section>
  );
};
