// src/utils/rechercheFiltres.js
// ═══════════════════════════════════════════════════════════════════════════
// LES FILTRES DE LA RECHERCHE : URL, ÉPINGLES, RECHERCHES RÉCENTES
// ═══════════════════════════════════════════════════════════════════════════
// L'URL de `/recherche` est la seule vérité de ce qui est affiché : un lien
// partagé rouvre la même liste. Les ÉPINGLES sont des filtres que le visiteur
// garde d'une recherche à l'autre (« En stock », une marque, un rayon, un
// prix) : elles sont ajoutées à l'URL de chaque NOUVELLE recherche, et rien
// de plus. Gardées sur le poste (localStorage), jamais envoyées ailleurs.

const CLE_EPINGLES = "axe-recherche-epingles";
const CLE_RECENTES = "axe-recherches-recentes";

/** Les quatre filtres, dans l'ordre où ils s'affichent. */
export const TYPES_FILTRE = ["rayon", "marque", "stock", "max"];

function lire(cle) {
  try {
    const valeur = JSON.parse(localStorage.getItem(cle) || "[]");
    return Array.isArray(valeur) ? valeur : [];
  } catch {
    return [];
  }
}

function ecrire(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // Navigation privée pleine ou stockage refusé : la fonction se perd, pas la page.
  }
}

/** `[{type, valeur, libelle}]` — un seul par type. */
export function lireEpingles() {
  return lire(CLE_EPINGLES).filter(
    (e) => e && TYPES_FILTRE.includes(e.type) && typeof e.valeur === "string" && e.valeur,
  );
}

export function basculerEpingle(filtre) {
  const actuelles = lireEpingles();
  const deja = actuelles.some((e) => e.type === filtre.type && e.valeur === filtre.valeur);
  const suivantes = actuelles.filter((e) => e.type !== filtre.type);
  if (!deja) suivantes.push(filtre);
  ecrire(CLE_EPINGLES, suivantes);
  window.dispatchEvent(new Event("axe-epingles"));
  return suivantes;
}

export function estEpingle(epingles, type, valeur) {
  return epingles.some((e) => e.type === type && e.valeur === String(valeur));
}

/** Les filtres lus dans l'URL de `/recherche`. */
export function filtresDepuisUrl(params) {
  const max = Number.parseFloat(params.get("max") || "");
  return {
    rayon: params.get("rayon") || "",
    marque: params.get("marque") || "",
    stock: params.get("stock") === "1",
    max: Number.isFinite(max) && max > 0 ? String(max) : "",
  };
}

/** L'adresse d'une recherche : la saisie, les filtres, le tri, la page. */
export function urlRecherche(q, filtres = {}, { tri, page } = {}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (filtres.rayon) params.set("rayon", filtres.rayon);
  if (filtres.marque) params.set("marque", filtres.marque);
  if (filtres.stock) params.set("stock", "1");
  if (filtres.max) params.set("max", filtres.max);
  if (tri && tri !== "pertinence") params.set("tri", tri);
  if (page > 1) params.set("page", String(page));
  return `/recherche?${params.toString()}`;
}

/** Les épingles, sous la forme des filtres de l'URL. */
export function filtresEpingles(epingles = lireEpingles()) {
  const filtres = { rayon: "", marque: "", stock: false, max: "" };
  epingles.forEach((e) => {
    filtres[e.type] = e.type === "stock" ? true : e.valeur;
  });
  return filtres;
}

export function lireRecentes() {
  return lire(CLE_RECENTES).filter((r) => typeof r === "string" && r.trim()).slice(0, 6);
}

export function retenirRecherche(q) {
  const saisie = (q || "").trim();
  if (saisie.length < 2) return;
  const suivantes = [saisie, ...lireRecentes().filter((r) => r.toLowerCase() !== saisie.toLowerCase())];
  ecrire(CLE_RECENTES, suivantes.slice(0, 6));
}

export function oublierRecentes() {
  ecrire(CLE_RECENTES, []);
}
