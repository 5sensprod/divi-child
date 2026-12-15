import { useEffect, useState } from "react";
import { fetchCategoryPage } from "../services/axeCatalog";

// Les références préférées ne sont retenues que si le catalogue les renvoie
// dans le rayon demandé. Une nouvelle photo de catégorie reste prioritaire.
const preferences = {
  "bundle-3": "bundle-piano-numerique-casio-cdp110",
  "mediators-et-onglets": "d-addario-classic-0-70mm-son-parfait-jeu-ideal",
  "percu-bien-etre": "cymbalette-tingsha-meinl-sonic-energy",
  "petites-percussions": "assortiment-4-oeuf-shaker-nino",
};

const pages = new Map();
const attente = [];
let enCours = 0;

function suivant() {
  if (enCours >= 2 || !attente.length) return;
  enCours++;
  const { slug, page, resolve, reject } = attente.shift();
  fetchCategoryPage({ slug, page, perPage: 12 })
    .then(data => {
      const photos = data.products.filter(p => p.image);
      const choix = photos.find(p => p.slug === preferences[slug]);
      const urls = [...new Set([choix?.image, ...photos.map(p => p.image)].filter(Boolean))];
      resolve({ urls, suite: data.products.length > 0 && page * data.per_page < data.total });
    })
    .catch(reject)
    .finally(() => { enCours--; suivant(); });
}

function lire(slug, page) {
  const cle = slug + "/" + page;
  if (!pages.has(cle)) {
    const requete = new Promise((resolve, reject) => {
      attente.push({ slug, page, resolve, reject });
      suivant();
    });
    pages.set(cle, requete);
    requete.catch(() => pages.delete(cle));
  }
  return pages.get(cle);
}

export function usePhotoRayon(slug, image, produit) {
  const [erreurs, setErreurs] = useState([]);
  const [secours, setSecours] = useState(null);
  // Recherche terminée sans photo (ou en panne) : le repli s'affiche, plus le squelette.
  const [fini, setFini] = useState(false);
  const source = [image, produit, secours].find(url => url && !erreurs.includes(url));

  useEffect(() => {
    if (!slug || source) return;
    let actif = true;
    async function chercher() {
      for (let page = 1; actif; page++) {
        const { urls, suite } = await lire(slug, page);
        const photo = urls.find(url => !erreurs.includes(url));
        if (photo && actif) setSecours(photo);
        if (photo || !suite) break;
      }
      if (actif) setFini(true);
    }
    chercher().catch(() => { if (actif) setFini(true); });
    return () => { actif = false; };
  }, [slug, source, erreurs]);

  return {
    source,
    // Vrai tant qu'une photo est encore cherchée : l'appelant montre son squelette.
    chargement: Boolean(slug) && !source && !fini,
    echec: () => setErreurs(prev => [...prev, source]),
  };
}
