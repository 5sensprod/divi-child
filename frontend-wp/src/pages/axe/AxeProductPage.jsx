// Fiche vitrine. Le HTML de description provient du catalogue du magasin.
// Assainir ce contenu avant toute ouverture de la saisie à des tiers.
import "./ficheProduit.css";
import { useLectureAuto } from "../../hooks/useLectureAuto";
import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Maximize2, Ticket, X } from "lucide-react";

import { fetchProductBySlug } from "../../services/axeCatalog";
import Background from "../../components/UI/Background";
import Breadcrumb from "../../components/UI/Breadcrumb";
import Title from "../../components/UI/Title";
import StockBadge from "../../components/Product/StockBadge";
import AxeConditionBadge from "../../components/Product/AxeConditionBadge";
import AxeFeaturedBadge from "../../components/Product/AxeFeaturedBadge";
import AxeSaleBadge from "../../components/Product/AxeSaleBadge";
import AxePrice from "../../components/Product/AxePrice";
import { ProductPageBodySkeleton } from "../../components/UI/LoadingSkeleton";
import WishlistButton from "../../components/UI/WishlistButton";
import AxeRelatedProducts from "../../components/Product/AxeRelatedProducts";
import AxeProductLinks from "../../components/Product/AxeProductLinks";
import { libelleRupture } from "../../utils/axeAvailability";
import { useTitrePage } from "../../hooks/useTitrePage";
import { estPassCulture } from "../../hooks/usePassCulture";

/**
 * Notre export ne porte pas `stock_status` — seulement un entier.
 *
 * On le traduit ici plutôt que d'ajouter un champ au contrat : le statut est
 * *calculable* à partir du stock, et le modèle cible a tranché que ce qui est
 * calculable ne se stocke pas. Un stock nul ou négatif donne « Réappro » —
 * ou le message que le magasin a écrit pour cette fiche (`availability`,
 * `utils/axeAvailability.js`) : cette vitrine ne vend pas, et `StockBadge` n'y
 * affiche plus jamais « Rupture de stock ».
 */
function stockProps(product) {
  const stock = product.stock;
  return {
    stockStatus: stock > 0 ? "instock" : "outofstock",
    manageStock: true,
    stockQuantity: Number.isFinite(stock) ? stock : 0,
    outOfStockLabel: libelleRupture(product),
  };
}

/**
 * La pastille de marque, avec son logo quand il existe.
 *
 * ─── LE REPLI EST LE CAS NORMAL, PAS LE CAS D'ERREUR ──────────────────────
 * Trois marques sur 288 ont leurs images en ligne au 19 août 2026 : la très
 * grande majorité des pages produit n'aura pas de logo, et l'absence doit
 * donc être PROPRE et SILENCIEUSE. Sans logo, on rend exactement la pastille
 * d'avant — même bordure, même fond, même texte : aucun trou réservé, aucune
 * icône « image manquante », aucun décalage de mise en page.
 *
 * `brand.image` est consommée TELLE QUELLE. C'est une URL complète, composée
 * côté serveur à partir de `media_base_url` : ce bundle est public et déjà en
 * production, il ne doit porter aucun préfixe de médias qu'il faudrait
 * reconstruire à chaque déménagement. Ne jamais la préfixer ici.
 *
 * Pas de `loading="lazy"` : le logo est au-dessus de la ligne de flottaison,
 * il pèse 24 pixels de côté, et le différer ne ferait que le faire apparaître
 * après le reste de la page.
 *
 * `broken` couvre le seul cas restant : l'URL est là mais les octets ne
 * répondent pas (déploiement à moitié, fichier retiré du disque). On repasse
 * alors au repli plutôt que de laisser l'icône d'image cassée du navigateur.
 */
function BrandBadge({ brand }) {
  const [broken, setBroken] = useState(false);
  const showLogo = Boolean(brand.image) && !broken;

  return (
    <span className="flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
      {showLogo && (
        <img
          src={brand.image}
          alt=""
          aria-hidden="true"
          onError={() => setBroken(true)}
          className="h-6 w-6 shrink-0 object-contain"
        />
      )}
      {brand.name}
    </span>
  );
}

function ProductGallery({ product }) {
  const dialog = useRef(null);
  const [zoom, setZoom] = useState(false);
  const [broken, setBroken] = useState([]);
  const [index, setIndex] = useState(0);
  const images = [...new Set([product.image, ...(product.gallery || [])])]
    .filter(url => url && !broken.includes(url));
  const n = images.length;
  const active = images[index % n];
  const move = step => setIndex(i => (i + step + n) % n);
  const auto = useLectureAuto(() => move(1), 4000, n > 1 && !zoom);
  if (!active) return null;
  const fail = url => setBroken(old => [...old, url]);
  const arrows = n > 1 && <>
    <button type="button" aria-label="Photo précédente" onClick={() => move(-1)}><ChevronLeft /></button>
    <button type="button" aria-label="Photo suivante" onClick={() => move(1)}><ChevronRight /></button>
  </>;
  return (
    <div className="fiche-photos" ref={auto.ref} {...auto.interactions}>
      <button type="button" className="fiche-cadre" aria-label="Agrandir la photo"
        onClick={() => { dialog.current.showModal(); setZoom(true); }}>
        <img key={active} src={active} alt={product.title} onError={() => fail(active)} />
        <Maximize2 size={20} />
      </button>
      {n > 1 && <div className="fiche-controles">
        <div className="fiche-mini">
          {images.map((url, i) => <button key={url} type="button" aria-current={url === active}
            aria-label={`Photo ${i + 1} sur ${n}`} onClick={() => setIndex(i)}>
            <img src={url} alt="" onError={() => fail(url)} />
          </button>)}
        </div>
        {auto.bouton("Galerie produit")}
      </div>}
      <dialog ref={dialog} className="fiche-zoom" aria-label={product.title} onClose={() => setZoom(false)}
        onKeyDown={e => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}>
        <button type="button" aria-label="Fermer" onClick={() => dialog.current.close()}><X /></button>
        <img src={active} alt={product.title} />
        {arrows}
      </dialog>
    </div>
  );
}

// Seuls les courts paragraphes de texte simple passent dans le bandeau.
// Tout contenu structuré ou enrichi reste intact dans le corps de fiche.
function descriptionParts(html) {
  const doc = new DOMParser().parseFromString(html || "", "text/html");
  const intro = [];
  for (const node of [...doc.body.childNodes]) {
    if (node.nodeType === 3 && !node.textContent.trim()) continue;
    if (node.nodeName !== "P" || node.children.length || intro.length === 2 ||
        node.textContent.length > (intro.length ? 95 : 300)) break;
    if (node.textContent.trim()) intro.push(node.textContent.trim());
    node.remove();
  }
  const specs = [...doc.body.children].find(el => /^H[23]$/.test(el.tagName) &&
    /caractéristiques/i.test(el.textContent) && el.nextElementSibling?.tagName === "TABLE");
  const second = doc.createElement("div");
  if (specs?.previousElementSibling) {
    while (specs.nextSibling) second.append(specs.nextSibling);
    second.prepend(specs);
  }
  return { intro, blocks: [doc.body.innerHTML, second.innerHTML].filter(x => x.trim()) };
}

const AxeProductPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({
    loading: true,
    error: null,
    data: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, error: null, data: null });

    fetchProductBySlug(slug)
      .then((data) => {
        if (!cancelled) setState({ loading: false, error: null, data });
      })
      .catch((error) => {
        if (!cancelled)
          setState({ loading: false, error: error.message, data: null });
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const { loading, error, data } = state;
  useTitrePage(error ? "Produit introuvable" : data?.product?.title);

  if (loading) {
    return (
      <div>
        <div className="h-[64px] lg:h-[76px]" aria-hidden="true" />
        <section className="sticky top-[80px] z-[990] overflow-hidden py-3 lg:top-[94px]">
          <Background variant="ocean-night" opacity={1} animated={true} />
          <div className="container-divi relative z-20">
            <div className="flex justify-end">
              <Breadcrumb loading />
            </div>
          </div>
        </section>

        <ProductPageBodySkeleton />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <section className="relative overflow-hidden min-h-[200px] page-content">
          <Background variant="auto" opacity={1} animated={true} />
          <div className="container-divi relative z-20">
            <div className="py-12 text-center">
              <Title
                tag="h1"
                className="mb-4 text-white"
                animationType="equalizer"
                gradient="default"
                mode="neon"
              >
                Produit non trouvé
              </Title>
              <p className="mb-6 text-white/80">
                {error || "Ce produit n'existe pas ou n'est plus disponible"}
              </p>
              <button
                onClick={() => navigate("/")}
                className="rounded-lg bg-pink-500 px-6 py-3 text-white transition-colors hover:bg-pink-600"
              >
                Retour à l'accueil
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const { product, categories = [] } = data;

  const rayon = categories.find(c => c.slug !== "occasions") || categories[0];
  const { intro, blocks } = descriptionParts(product.description);
  const breadcrumbItems = [
    { label: "Accueil", path: "/" },
    { label: "Boutique", path: "/shop" },
    ...(rayon ? [{ label: rayon.name, path: `/categorie-produit/${rayon.slug}` }] : []),
    { label: product.sku || product.title },
  ];

  return (
    <div className="bg-gray-50">
      <section className="fiche-hero relative overflow-hidden text-white">
        <Background variant="ocean-night" opacity={1} animated />
        <div className="container-divi relative z-10">
          <Breadcrumb items={breadcrumbItems} />
          <div className="fiche-grille">
            <ProductGallery key={product.id} product={product} />
            <div className="fiche-titre">
              <div className="flex flex-wrap items-center gap-3">
                {product.brand && <BrandBadge brand={product.brand} />}
                <AxeConditionBadge state={product.commercial_state} size="md" />
                <AxeSaleBadge state={product.sale_state} size="md" />
                <AxeFeaturedBadge featured={product.featured} size="md" />
              </div>
              <h1>{product.title}</h1>
            </div>
            <div className="fiche-infos">
              {intro.map((p, i) => <p key={i}>{p}</p>)}
              <div className="fiche-prix flex flex-wrap items-center gap-4">
                <AxePrice product={product} size="lg" priceClassName="text-white" />
                <StockBadge {...stockProps(product)} size="md" showQuantity />
                <WishlistButton product={product} iconSize={23} className="rounded-full bg-white p-3" />
              </div>
              {/* Seulement pour les articles de config/passCulture.js qui tiennent
                  (stock, prix au plus le plafond) : voir hooks/usePassCulture.js. */}
              {estPassCulture(product) && (
                <p className="inline-flex items-center gap-2 rounded-full border border-pink-400/60 bg-pink-500/15 px-3 py-1 text-sm font-semibold text-pink-100 shadow-[0_0_14px_#ff3fd133]">
                  <Ticket size={16} aria-hidden="true" />
                  Réservable avec le pass Culture, en magasin
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
                {product.sku && <span>Réf. {product.sku}</span>}
                {categories.map(c => <Link key={c.id} to={`/categorie-produit/${c.slug}`} className="hover:text-cyan-200 underline underline-offset-4">{c.name.replace(/^\*\s*/, "")}</Link>)}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="container-divi py-8">
        {blocks.length > 0 && <div className="grid gap-6 lg:grid-flow-col lg:auto-cols-fr">
          {blocks.map((html, i) => <div key={i} className="fiche-details axe-rte min-w-0 overflow-x-auto rounded-2xl bg-white p-5 text-gray-700 shadow-sm md:p-8"
            dangerouslySetInnerHTML={{ __html: html }} />)}
        </div>}
        <AxeProductLinks links={product.links} />
        <AxeRelatedProducts categorySlug={rayon?.slug} currentProductId={product.id} />
      </section>
    </div>
  );
};

export default AxeProductPage;
