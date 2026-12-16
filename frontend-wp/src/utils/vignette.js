// L'image à poser dans une PETITE tuile (rayons de l'accueil) : la vignette
// 640 de `catalog.php` si elle existe, sinon l'original, comme avant.
//
// `thumbs` vaut `null` ou `{ "320": url, "640": url }`, la clé étant le plus
// grand côté en pixels (16 décembre 2026). La 640 couvre une tuile de ~300 px
// sur un écran à double densité, pour ~25 Ko au lieu d'un original qui pèse
// souvent 1 Mo. Les grilles de produits passent, elles, par `AxeProductImage`,
// qui pose un `srcset` complet.
export const vignette = (entite) => entite?.thumbs?.["640"] || entite?.image || null;
