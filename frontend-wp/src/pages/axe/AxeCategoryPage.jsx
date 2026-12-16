// frontend-wp/src/pages/axe/AxeCategoryPage.jsx
// ═══════════════════════════════════════════════════════════════════════════
// PAGE CATÉGORIE — lue dans la base Axe Musique
// ═══════════════════════════════════════════════════════════════════════════
// Remplace `CategoryPage.jsx` quand `VITE_USE_AXE_CATALOG=true`. Les deux
// coexistent le temps de la bascule ; celle-ci ne parle qu'à notre API, l'autre
// qu'à WooCommerce. Aucune des deux n'appelle l'autre.
//
// Même habillage que la page WooCommerce : bandeau `ocean-night` portant le
// titre et le décompte, corps sur fond dégradé. La bascule ne doit pas se voir.
//
// ⚠️ LES SLUGS NE SONT PAS CEUX DE WORDPRESS. Ce sont les nôtres, produits à
// l'export et figés au premier envoi. Une URL WordPress connue ne résout donc
// pas ici, et c'est pour cela que le menu et les pages basculent ENSEMBLE.
//
// Les photos de rayon sont résolues par EnteteRayon via le catalogue.
//
// Pas de TRI, contrairement à la page WooCommerce : le sien travaille sur la
// liste complète, chargée d'un bloc. Ici la liste est paginée côté serveur —
// le porter demanderait de le pousser en SQL, ce qui est un ticket à part.
//
// Des FILTRES, en revanche, il y en a — mais uniquement sur la page affichée,
// et la barre l'annonce elle-même. Voir `AxeProductFilter.jsx`, dont l'en-tête
// explique pourquoi ce choix a été préféré au silence.

import React, { useEffect, useRef, useState } from "react";
import { useFilAriane } from "../../context/FilArianeContext";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { fetchCategoryPage } from "../../services/axeCatalog";
import { useTitrePage } from "../../hooks/useTitrePage";
import Background from "../../components/UI/Background";
import EnteteRayon from "./EnteteRayon";
import Title from "../../components/UI/Title";
import AxeProductImage from "../../components/Product/AxeProductImage";
import AxeConditionBadge from "../../components/Product/AxeConditionBadge";
import AxeFeaturedBadge from "../../components/Product/AxeFeaturedBadge";
import AxeSaleBadge from "../../components/Product/AxeSaleBadge";
import AxePrice from "../../components/Product/AxePrice";
import { libelleRupture } from "../../utils/axeAvailability";
import WishlistButton from "../../components/UI/WishlistButton";
import AxeProductFilter, {
  DEFAULT_AXE_FILTERS,
  applyAxeFilters,
} from "../../components/Product/AxeProductFilter";

const PER_PAGE = 24;

/**
 * Le slug est le DERNIER segment de l'URL.
 *
 * La route est `/categorie-produit/*` et WordPress y mettait une hiérarchie
 * (`parent/enfant`). Nos slugs sont plats et uniques : prendre le dernier
 * segment accepte les deux formes sans avoir à les distinguer.
 */
function slugFromPath(pathname) {
  const segments = pathname.split("/").filter(Boolean);
  return segments[segments.length - 1] || "";
}

// Même fil d'Ariane que la page produit, et pour la même raison : depuis une
// sous-catégorie, remonter à la catégorie parente ne doit pas demander le
// bouton « retour » du navigateur. La chaîne vient du serveur, de la racine
// au parent direct ; la catégorie courante la referme, sans lien.
const filDuRayon = (data) => [
  { label: "Accueil", path: "/" },
  { label: "Boutique", path: "/shop" },
  ...(data?.ancestors || []).map((ancestor) => ({
    label: ancestor.name,
    path: `/categorie-produit/${ancestor.slug}`,
  })),
  ...(data?.category ? [{ label: data.category.name }] : []),
];

const AxeCategoryPage = () => {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const slug = slugFromPath(location.pathname);
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const recherche = searchParams.get("q") || "";

  const [state, setState] = useState({
    loading: true,
    error: null,
    data: null,
  });
  const [filters, setFilters] = useState(DEFAULT_AXE_FILTERS);

  // Les filtres ne portent que sur la page affichée : les garder d'une page à
  // l'autre laisserait croire qu'ils suivent la navigation.
  useEffect(() => {
    setFilters(DEFAULT_AXE_FILTERS);
  }, [slug, page, recherche]);

  useEffect(() => {
    let cancelled = false;
    setState(previous => ({ ...previous, loading: true, error: null, data: previous.requestedSlug === slug ? previous.data : null }));

    fetchCategoryPage({ slug, page, perPage: PER_PAGE, spotlight: true, q: recherche })
      .then((data) => {
        if (!cancelled) setState({ loading: false, error: null, data, requestedSlug: slug });
      })
      .catch((error) => {
        if (!cancelled)
          setState({ loading: false, error: error.message, data: null });
      });

    return () => {
      cancelled = true;
    };
  }, [slug, page, recherche]);

  const { loading, error, data } = state;

  // Le fil d'Ariane vit dans le header (`FilArianeContext`), sous le menu
  // réduit : il reste visible au défilement. Appelé avant tout retour anticipé.
  const rayonCourant = state.requestedSlug === slug ? data : null;
  useFilAriane(rayonCourant?.category ? filDuRayon(rayonCourant) : null);
  // Le nom de la catégorie demandée seulement : pendant un changement de rayon,
  // `data` porte encore l'ancienne.
  useTitrePage(
    error ? "Rayon introuvable" : state.requestedSlug === slug ? data?.category?.name : null,
  );

  if (error) {
    return (
      <div>
        <section className="relative overflow-hidden page-content pt-32 pb-8">
          <Background variant="auto" opacity={1} animated={true} />
          <div className="container-divi relative z-10">
            <div className="py-10 text-center">
              <Title
                tag="h1"
                className="mb-4 text-white drop-shadow-lg"
                animationType="none"
                gradient="ocean"
                mode="oceanNight"
                bold="true"
              >
                Catégorie indisponible
              </Title>
              <p className="mb-6 text-white/80">{error}</p>
              <Link
                to="/"
                className="rounded-lg bg-pink-500 px-6 py-3 text-white transition-colors hover:bg-pink-600"
              >
                Retour à l'accueil
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // Les anciens favoris doivent également ouvrir le rayon qui contient les casques.
  if (slug === "casques" && data?.category?.slug === slug && data.total === 0) {
    return <Navigate replace to="/categorie-produit/casques-audio" />;
  }

  const category = data?.category;
  const ancestors = data?.ancestors || [];


  const breadcrumbItems = filDuRayon(data);
  const products = data?.products || [];
  const visibleProducts = applyAxeFilters(products, filters);
  const total = data?.total || 0;
  const lastPage = Math.max(1, Math.ceil(total / PER_PAGE));

  // L'URL porte la page et la recherche : un lien partagé rouvre la même grille.
  const parametres = (pageVoulue, q) => {
    const suivants = {};
    if (q) suivants.q = q;
    if (pageVoulue > 1) suivants.page = String(pageVoulue);
    return suivants;
  };
  const goToPage = (next) => {
    setSearchParams(parametres(next, recherche));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  // Chercher ne quitte pas la page : le défilement n'est pas remis en haut
  // (`garderDefilement`, lu par le ScrollManager d'App.jsx) et, la réponse
  // arrivée, le haut du filtre se cale juste sous le header.
  const filtre = useRef(null);
  const ancrer = useRef(false);
  const chercher = (q) => {
    ancrer.current = true;
    setSearchParams(parametres(1, q), { replace: true, state: { garderDefilement: true } });
  };
  useEffect(() => {
    if (loading || !ancrer.current || !filtre.current) return;
    ancrer.current = false;
    const nav = document.querySelector("header nav.z-navigation");
    const basHeader = nav ? nav.getBoundingClientRect().bottom : 0;
    const haut = filtre.current.getBoundingClientRect().top + window.scrollY - basHeader - 12;
    window.scrollTo({ top: Math.max(0, haut), behavior: "smooth" });
  }, [loading, recherche]);
  const rayonCharge = Boolean(data) && state.requestedSlug === slug;
  const totalRayon = data?.total_rayon ?? total;

  return (
    <div>
      {category && state.requestedSlug === slug ? (
        <EnteteRayon key={slug} data={data} fil={breadcrumbItems} />
      ) : (
        <div className="h-52 bg-slate-900" aria-hidden="true" />
      )}

      {/* min-h-screen : même avec peu de résultats, la page reste assez
          haute pour que le filtre se cale sous le header. */}
      <section ref={filtre} className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-6">
        <div className="container-divi">
          {/* La description du rayon n'est plus affichée (16 décembre 2026,
              décision du propriétaire) : elle reste servie aux moteurs par
              `server/seo/page.php`. */}
          {/* Monté tant que le rayon est le bon, même pendant un chargement :
              sinon le champ de recherche perdrait le focus à chaque frappe. */}
          {rayonCharge && totalRayon > 0 && (
            <AxeProductFilter
              products={products}
              filters={filters}
              onChange={setFilters}
              resultCount={visibleProducts.length}
              hasMultiplePages={lastPage > 1}
              search={recherche}
              onSearch={chercher}
              searchTotal={total}
              searching={loading}
            />
          )}

          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="h-72 animate-pulse rounded-lg bg-white shadow-sm"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <p className="py-12 text-center text-gray-500">
              {recherche
                ? `Aucun produit de ce rayon ne correspond à « ${recherche} ».`
                : "Aucun produit dans cette catégorie pour le moment."}
            </p>
          ) : visibleProducts.length === 0 ? (
            <p className="py-12 text-center text-gray-500">
              Aucun produit de cette page ne correspond à ces filtres.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <AxeProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {lastPage > 1 && !loading && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm shadow-sm transition-colors hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Précédent
              </button>
              <span className="text-sm text-gray-600">
                Page {page} sur {lastPage}
              </span>
              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={page >= lastPage}
                className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm shadow-sm transition-colors hover:bg-gray-50 disabled:opacity-40"
              >
                Suivant
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

/**
 * Carte produit.
 *
 * Volontairement PAS `ProductCard` : celui-ci lit `product.images[0].src`,
 * `sale_price`, `regular_price` et `stock_status` — la forme WooCommerce.
 * L'adapter demanderait soit de traduire nos objets à chaque rendu, soit de
 * lui apprendre une seconde forme, alors qu'il est déjà consommé par plusieurs
 * écrans qui n'ont rien demandé.
 */
export const AxeProductCard = ({ product }) => {
  const url = `/produit/${product.slug || product.id}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm transition-all hover:shadow-md">
      <Link to={url} className="block">
        {/* Même hauteur d'image que la carte de référence : les grilles restent
            alignées, qu'un produit ait déjà une image en ligne ou non. */}
        <div className="flex h-52 items-center justify-center bg-white p-3">
          <AxeProductImage src={product.image} thumbs={product.thumbs} taille={208} alt={product.title} />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex min-h-5 flex-wrap items-center gap-2">
          {product.brand && (
            <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600">
              {product.brand.name}
            </span>
          )}
          {/* La pastille dit l'opération ; le prix barré, lui, est rendu par
              AxePrice plus bas, à partir de `promo`. */}
          {/* Ce que l'objet EST ; la suivante dit l'OPÉRATION en cours
              dessus. Une occasion soldée porte les deux. */}
          <AxeConditionBadge state={product.commercial_state} />
          <AxeSaleBadge state={product.sale_state} />
          {/* Indépendante des deux autres : elles se cumulent toutes. */}
          <AxeFeaturedBadge featured={product.featured} />
        </div>

        <div className="mb-4 flex items-start justify-between gap-3">
          <Link to={url} title={product.title} className="min-h-12 flex-1">
            <h3 className="line-clamp-2 text-base font-semibold leading-6 text-gray-900 transition-colors hover:text-sky-600 sm:text-lg">
              {product.title}
            </h3>
          </Link>
          <WishlistButton
            product={product}
            iconSize={28}
            className="flex-shrink-0 rounded-full p-1 text-gray-400 hover:bg-gray-100"
          />
        </div>

        <div className="mt-auto flex items-end justify-between gap-2">
          <AxePrice product={product} size="md" />
          <span
            className={`text-xs font-medium ${
              product.stock > 0 ? "text-emerald-600" : "text-orange-600"
            }`}
          >
            {product.stock > 0 ? "En stock" : libelleRupture(product)}
          </span>
        </div>

        <Link
          to={url}
          className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-base font-medium text-white shadow-sm transition hover:from-fuchsia-500 hover:to-sky-400"
        >
          Voir le produit
        </Link>
      </div>
    </article>
  );
};

export default AxeCategoryPage;
