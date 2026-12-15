// src/hooks/useVitrine.js
// ═══════════════════════════════════════════════════════════════════════════
// LES VITRINES DU HEADER
// ═══════════════════════════════════════════════════════════════════════════
// Lues UNE fois par visite : le bandeau du desktop et le menu mobile montrent
// les mêmes produits, et un survol ne doit pas relancer une requête. D'où un
// cache au niveau du module, partagé par tous les composants qui l'appellent.
//
// Un échec vaut une liste VIDE, jamais une erreur affichée : une vitrine est
// un bonus du header, pas une page. Vide, l'entrée qui l'ouvre disparaît —
// c'est notamment le cas tant que `featured-products` n'est pas déposé sur le
// serveur (400 « Action inconnue »).

import { useEffect, useState } from "react";
import {
  fetchFeaturedProducts,
  fetchLatestProducts,
  fetchOccasions,
  fetchPromotions,
} from "../services/axeCatalog";

// Une vitrine se REGARDE : on lit plus large que ce qu'on montre, et les
// fiches qui ont une photo passent devant. Mesuré le 15 décembre 2026 : les
// huit dernières arrivées n'avaient encore aucune photo en ligne (le miroir
// des images suit l'export), et le panneau n'était qu'une rangée de cadres
// vides — et les 32 dernières, toutes sans photo. D'où 48, le plafond de
// `catalog.php`. L'ordre du serveur est gardé à l'intérieur de chaque groupe ;
// sans assez de photos, les fiches sans image complètent.
// 12 : les rangées des pages en montrent 12, le panneau du header les 8
// premières (`VitrinePanneau`).
const AFFICHES = 12;
const LECTURE = 48;

function photosDabord(produits) {
  const avec = produits.filter((p) => p.image);
  const sans = produits.filter((p) => !p.image);
  return [...avec, ...sans];
}

export const VITRINES = {
  nouveautes: {
    id: "nouveautes",
    titre: "Nouveautés",
    // « Mis en ligne », pas « arrivés en magasin » : `latest` trie sur la
    // première mise en ligne (`first_seen_at`), pas sur une date de réception.
    sousTitre: "Les derniers articles mis en ligne",
    charger: () => fetchLatestProducts({ limit: LECTURE }),
  },
  promotions: {
    id: "promotions",
    titre: "Promotions",
    sousTitre: "Les prix réduits en cours, soldes compris",
    charger: () => fetchPromotions({ limit: LECTURE }),
  },
  coupsDeCoeur: {
    id: "coupsDeCoeur",
    titre: "Coups de cœur",
    sousTitre: "La sélection de l'équipe Axe Musique",
    charger: () => fetchFeaturedProducts({ limit: LECTURE }),
  },
  occasion: {
    id: "occasion",
    titre: "Occasion",
    sousTitre: "Les articles d’occasion du magasin",
    charger: () => fetchOccasions({ limit: LECTURE }),
  },
};

const cache = new Map(); // id → Promise<produit[]>

function charger(id) {
  if (!cache.has(id)) {
    cache.set(
      id,
      VITRINES[id]
        .charger()
        .then((data) => photosDabord(data?.products ?? []))
        .catch(() => []),
    );
  }
  return cache.get(id);
}

/**
 * Les produits d'une vitrine. `produits` vaut `null` pendant le chargement,
 * puis un tableau (vide en cas d'échec).
 */
export function useVitrine(id, limite = AFFICHES) {
  const [produits, setProduits] = useState(null);

  useEffect(() => {
    let annule = false;
    charger(id).then((liste) => {
      if (!annule) setProduits(liste.slice(0, limite));
    });
    return () => {
      annule = true;
    };
  }, [id, limite]);

  return produits;
}
