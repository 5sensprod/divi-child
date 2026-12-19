// src/hooks/usePassCulture.js
// ═══════════════════════════════════════════════════════════════════════════
// LES ARTICLES « PASS CULTURE » — la règle de la diapositive du carrousel
// ═══════════════════════════════════════════════════════════════════════════
// La liste vient de `config/passCulture.js` (slugs), les prix et le stock de
// `catalog.php?action=product` — jamais recopiés. Le site ne décide qu'une
// chose : écarter ce qui ne tient plus (rupture, sans photo, prix actuel au-
// dessus du plafond, puisque le pass ne se complète pas par un autre paiement).
//
// Un article n'est « pass Culture » que s'il est DANS LA LISTE : le jeune
// réserve sur l'application, et seul ce que le magasin y propose s'y trouve.
// La fiche produit ne porte AUCUNE mention (décision du 16/12/2026) : le
// bandeau général `AvantagesMagasin` en bas des fiches parle du pass.

import { useEffect, useState } from "react";

import { passCulture } from "../config/passCulture";
import { paiementFractionne } from "../config/paiementFractionne";
import { fetchProductBySlug } from "../services/axeCatalog";

// Le prix que paierait le client aujourd'hui : la promo en cours, jugée par le
// serveur (`promo` est déjà null hors période), sinon le prix d'origine.
export const prixActuel = (p) => p.promo?.price_ttc ?? p.price_ttc;

/** Vrai si l'article est dans la liste ET tient : en ligne, photo, stock, prix. */
export const estPassCulture = (p) =>
  Boolean(
    p?.slug &&
      passCulture.produits.includes(p.slug) &&
      p.image &&
      p.stock > 0 &&
      prixActuel(p) > 0 &&
      prixActuel(p) <= passCulture.plafond,
  );

const caches = new Map(); // une lecture par liste et par visite

function charger(cle, slugs, tient) {
  if (!caches.has(cle)) {
    caches.set(
      cle,
      Promise.all(
        slugs.map((slug) =>
          fetchProductBySlug(slug).then((d) => d.product).catch(() => null),
        ),
      ).then((liste) => liste.filter(tient)),
    );
  }
  return caches.get(cle);
}

export function useListe(cle, slugs, tient) {
  const [produits, setProduits] = useState(null);

  useEffect(() => {
    let actif = true;
    charger(cle, slugs, tient).then((liste) => {
      if (actif) setProduits(liste);
    });
    return () => {
      actif = false;
    };
  }, [cle, slugs, tient]);

  return produits;
}

/** Les articles pass Culture qui tiennent aujourd'hui ; `null` pendant la lecture. */
export const usePassCulture = () => useListe("pass", passCulture.produits, estPassCulture);

// 3× sans frais : en ligne, photo, en stock, et au moins 149 € (le seuil de
// config/paiementFractionne.js) — sous le seuil, l'article n'est pas annoncé.
export const tientFractionne = (p) =>
  Boolean(p?.slug && p.image && p.stock > 0 && prixActuel(p) >= paiementFractionne.seuil);

/** Les instruments de config/paiementFractionne.js qui tiennent ; `null` pendant la lecture. */
export const usePaiementFractionne = () =>
  useListe("fractionne", paiementFractionne.produits, tientFractionne);
