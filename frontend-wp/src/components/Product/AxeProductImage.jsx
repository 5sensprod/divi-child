// frontend-wp/src/components/Product/AxeProductImage.jsx
// ═══════════════════════════════════════════════════════════════════════════
// L'IMAGE D'UN PRODUIT DU CATALOGUE AXE — ou son absence, qui est la règle
// ═══════════════════════════════════════════════════════════════════════════
// `catalog.php` rend `product.image` : une URL COMPLÈTE, composée côté serveur
// à partir de `media_base_url` et du rang 0 de `image_paths`. Elle se consomme
// TELLE QUELLE et ne se préfixe JAMAIS ici — ce bundle est public et déjà en
// production, il n'a pas à porter le préfixe des médias.
//
// ─── L'ABSENCE EST LE CAS NORMAL, PAS LE CAS D'ERREUR ─────────────────────
// UN produit sur 2412 publiés a ses images en ligne au 20 août 2026 (mesuré à
// l'inventaire du miroir). Ils partent un par un, à la main. Le repli n'est
// donc pas un incident à signaler : c'est ce que ce site affiche presque
// partout, et il doit être calme.
//
// D'où la forme de ce composant : il rend le CONTENU d'un cadre que l'appelant
// a déjà dimensionné (`aspect-square`, `h-16 w-16`, `h-[400px]`…). Le cadre
// existe avec ou sans image, donc la mise en page ne bouge pas d'un pixel
// entre les deux cas — c'était déjà vrai avant que les images existent, et ça
// le reste.
//
// `broken` couvre le dernier cas : l'URL est là, les octets ne répondent pas
// (déploiement à moitié, rang effacé du disque). On repasse à l'icône plutôt
// que de laisser l'image cassée du navigateur. Même geste que `BrandBadge`.

import React, { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";

// ─── LES VIGNETTES (16 décembre 2026) ─────────────────────────────────────
// `catalog.php` rend aussi `thumbs` : `null`, ou `{ "320": url, "640": url }`,
// des WebP dont la clé est le PLUS GRAND CÔTÉ en pixels. Le cadre étant carré
// ou presque et l'image en `object-contain`, c'est ce côté qui remplit le
// cadre : `taille` est donc le côté du cadre, en pixels CSS, et le navigateur
// prend 320 sur un écran ordinaire, 640 sur un écran à double densité.
// Mesuré sur 50 photos du catalogue : 8,6 Ko en moyenne pour la 320, 25 Ko
// pour la 640, contre 600 Ko pour l'original.
//
// `thumbs` absent ou null — image pas encore rattrapée côté serveur — : on
// montre l'original, comme avant. Les URL se consomment telles quelles.

// Ordre croissant, pour un `srcset` lisible ; une taille inconnue est ignorée.
const srcsetDe = (thumbs) => {
  if (!thumbs || typeof thumbs !== "object") return null;
  const entrees = Object.entries(thumbs)
    .map(([cote, url]) => [Number(cote), url])
    .filter(([cote, url]) => Number.isInteger(cote) && cote > 0 && typeof url === "string" && url)
    .sort((a, b) => a[0] - b[0]);
  if (entrees.length === 0) return null;
  return {
    srcSet: entrees.map(([cote, url]) => `${url} ${cote}w`).join(", "),
    // Le repli d'un navigateur sans `srcset` : la plus grande.
    src: entrees[entrees.length - 1][1],
  };
};

const AxeProductImage = ({
  src,
  thumbs = null,
  taille = 300,
  alt = "",
  iconClassName = "h-8 w-8",
}) => {
  const vignettes = srcsetDe(thumbs);
  const [broken, setBroken] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const imageRef = useRef(null);

  // Le composant est réutilisé d'un produit à l'autre — une grille qui pagine,
  // un carrousel qui change de vignette. Sans ce reset, une image cassée
  // condamnerait la SUIVANTE, qui n'a rien fait de mal.
  useEffect(() => {
    setBroken(false);
    setLoaded(false);

    // Une image déjà présente dans le cache HTTP peut terminer avant que
    // l'effet de reset ne s'exécute. `complete` évite alors de la laisser
    // définitivement transparente après son `onLoad`.
    if (imageRef.current?.complete && imageRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src, vignettes?.srcSet]);

  if (!src || broken) {
    return <ImageOff className={`${iconClassName} text-gray-300`} />;
  }

  return (
    <div className="relative h-full w-full">
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse rounded-xl bg-gray-100"
          aria-hidden="true"
        />
      )}

      <img
        ref={imageRef}
        src={vignettes ? vignettes.src : src}
        srcSet={vignettes ? vignettes.srcSet : undefined}
        sizes={vignettes ? `${taille}px` : undefined}
        alt={alt}
        // Mesuré le 16 décembre 2026 (Lighthouse) : `/shop` téléchargeait
        // 91 photos, 26 Mo, dont des originaux de 3,7 Mo, toutes au chargement
        // — et leur décodage bloquait le fil principal plusieurs secondes.
        // Le cadre est dimensionné par l'appelant (voir plus haut) : différer
        // l'image ne fait rien bouger. Une image visible part tout de suite.
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setBroken(true)}
        className={`h-full w-full object-contain transition-opacity duration-300 ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </div>
  );
};

export default AxeProductImage;
