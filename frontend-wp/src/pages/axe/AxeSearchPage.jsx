// src/pages/axe/AxeSearchPage.jsx
// ═══════════════════════════════════════════════════════════════════════════
// /recherche — LES RÉSULTATS, AVEC DES FILTRES QU'ON PEUT ÉPINGLER
// ═══════════════════════════════════════════════════════════════════════════
// 16 décembre 2026. L'URL porte tout (`q`, `rayon`, `marque`, `stock`, `max`,
// `tri`, `page`) : un lien partagé rouvre la même liste, le retour arrière
// défait un filtre. Pertinence, filtres et compteurs viennent du serveur
// (`catalog.php`, action `search`, règle dans `server/lib/recherche.php`) :
// React n'en recalcule aucun.
//
// Chaque compteur d'une facette est celui qu'on obtient en cliquant : le
// serveur compte une facette sur les résultats filtrés par les AUTRES
// critères. Un filtre actif peut être ÉPINGLÉ : il s'ajoutera aux prochaines
// recherches (`utils/rechercheFiltres.js`).

import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Loader2, Pin, PinOff, Search, SlidersHorizontal, X } from "lucide-react";

import { rechercherCatalogue } from "../../services/axeCatalog";
import { AxeProductCard } from "./AxeCategoryPage";
import Background from "../../components/UI/Background";
import { useTitrePage } from "../../hooks/useTitrePage";
import {
  basculerEpingle,
  estEpingle,
  filtresDepuisUrl,
  lireEpingles,
  retenirRecherche,
  urlRecherche,
} from "../../utils/rechercheFiltres";
import "./axeSearchPage.css";

const PAR_PAGE = 24;
const MARQUES_VISIBLES = 8;
const nombre = new Intl.NumberFormat("fr-FR");
const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

function useEpingles() {
  const [epingles, setEpingles] = useState(lireEpingles);
  useEffect(() => {
    const relire = () => setEpingles(lireEpingles());
    window.addEventListener("axe-epingles", relire);
    window.addEventListener("storage", relire);
    return () => {
      window.removeEventListener("axe-epingles", relire);
      window.removeEventListener("storage", relire);
    };
  }, []);
  return epingles;
}

const BoutonEpingle = ({ filtre, epingles }) => {
  const actif = estEpingle(epingles, filtre.type, filtre.valeur);
  const Icone = actif ? PinOff : Pin;
  return (
    <button
      type="button"
      className="recherche-epingle"
      data-actif={actif}
      onClick={() => basculerEpingle(filtre)}
      aria-pressed={actif}
      title={actif ? "Ne plus garder ce filtre" : "Garder ce filtre pour mes prochaines recherches"}
    >
      <Icone size={14} aria-hidden="true" />
      <span className="sr-only">{actif ? "Désépingler" : "Épingler"} {filtre.libelle}</span>
    </button>
  );
};

export default function AxeSearchPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const q = (params.get("q") || "").trim();
  const filtres = filtresDepuisUrl(params);
  const tri = params.get("tri") || "pertinence";
  const page = Math.max(1, Number(params.get("page") || 1));
  const epingles = useEpingles();
  const [saisie, setSaisie] = useState(q);
  const [prixSaisi, setPrixSaisi] = useState(filtres.max);
  const [toutesMarques, setToutesMarques] = useState(false);
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const [etat, setEtat] = useState({ chargement: true, erreur: null, donnees: null });

  useTitrePage(q ? `Recherche « ${q} »` : "Recherche");
  useEffect(() => setSaisie(q), [q]);
  useEffect(() => setPrixSaisi(filtres.max), [filtres.max]);

  const cle = params.toString();
  useEffect(() => {
    if (q.length < 2) {
      setEtat({ chargement: false, erreur: null, donnees: null });
      return undefined;
    }
    let annule = false;
    setEtat((precedent) => ({ ...precedent, chargement: true, erreur: null }));
    rechercherCatalogue({ q, page, perPage: PAR_PAGE, tri, suggestions: page === 1, ...filtres })
      .then((donnees) => !annule && setEtat({ chargement: false, erreur: null, donnees }))
      .catch((erreur) => !annule && setEtat({ chargement: false, erreur: erreur.message, donnees: null }));
    return () => {
      annule = true;
    };
    // `cle` résume q, filtres, tri et page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);

  const aller = (changement, options = {}) => {
    navigate(urlRecherche(q, { ...filtres, ...changement }, { tri, page: 1, ...options }));
  };

  const { chargement, erreur, donnees } = etat;
  const produits = donnees?.products || [];
  const total = donnees?.total || 0;
  const facettes = donnees?.facettes || { rayons: [], marques: [], prix: null, en_stock: 0 };
  const suggestions = donnees?.suggestions || { rayons: [], marques: [] };
  const dernierePage = Math.max(1, Math.ceil(total / PAR_PAGE));
  const nomRayon = facettes.rayons.find((r) => r.id === filtres.rayon)?.name
    || epingles.find((e) => e.type === "rayon" && e.valeur === filtres.rayon)?.libelle || "Rayon";
  const nomMarque = facettes.marques.find((m) => m.id === filtres.marque)?.name
    || epingles.find((e) => e.type === "marque" && e.valeur === filtres.marque)?.libelle || "Marque";

  const actifs = [
    filtres.rayon && { type: "rayon", valeur: filtres.rayon, libelle: nomRayon },
    filtres.marque && { type: "marque", valeur: filtres.marque, libelle: nomMarque },
    filtres.stock && { type: "stock", valeur: "1", libelle: "En stock" },
    filtres.max && { type: "max", valeur: filtres.max, libelle: `Jusqu'à ${euros.format(Number(filtres.max))}` },
  ].filter(Boolean);
  const retirer = (type) => aller({ [type]: type === "stock" ? false : "" });
  const marques = toutesMarques ? facettes.marques : facettes.marques.slice(0, MARQUES_VISIBLES);

  const nouvelleRecherche = (event) => {
    event.preventDefault();
    const texte = saisie.trim();
    if (texte.length < 2) return;
    retenirRecherche(texte);
    navigate(urlRecherche(texte, filtres, { tri }));
  };

  const appliquerPrix = (event) => {
    event.preventDefault();
    const max = Number.parseFloat(String(prixSaisi).replace(",", "."));
    aller({ max: Number.isFinite(max) && max > 0 ? String(Math.round(max)) : "" });
  };

  return (
    <div>
      <section className="relative overflow-hidden page-content pt-32 pb-8 md:pt-36">
        <Background variant="ocean-night" opacity={1} animated={false} />
        <div className="container-divi relative z-10">
          <form className="recherche-page-champ" role="search" onSubmit={nouvelleRecherche}>
            <Search size={20} aria-hidden="true" />
            <input
              type="search"
              value={saisie}
              onChange={(event) => setSaisie(event.target.value)}
              placeholder="Rechercher un produit, une marque, une référence…"
              aria-label="Rechercher dans le catalogue"
              enterKeyHint="search"
            />
            <button type="submit">Rechercher</button>
          </form>
          <h1 className="recherche-page-titre">
            {q.length < 2 ? (
              "Que cherchez-vous ?"
            ) : (
              <>
                {chargement && !donnees ? "Recherche" : `${nombre.format(total)} résultat${total > 1 ? "s" : ""}`}
                <span> pour « {q} »</span>
              </>
            )}
          </h1>
          {suggestions.rayons.length > 0 && (
            <nav className="recherche-page-rayons" aria-label="Rayons correspondants">
              <span>Rayons :</span>
              {suggestions.rayons.map((rayon) => (
                <Link key={rayon.id} to={`/categorie-produit/${rayon.slug}`}>
                  {rayon.name} <small>{nombre.format(rayon.count)}</small>
                </Link>
              ))}
            </nav>
          )}
        </div>
      </section>

      <section className="recherche-page">
        <div className="container-divi">
          {q.length < 2 ? (
            <p className="py-16 text-center text-gray-500">Tapez au moins deux lettres pour lancer la recherche.</p>
          ) : erreur ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
              <p className="font-semibold">Recherche indisponible</p>
              <p>{erreur}</p>
            </div>
          ) : (
            <div className="recherche-page-grille">
              <aside className="recherche-filtres" data-ouvert={filtresOuverts} aria-label="Filtres">
                <div className="recherche-filtres-entete">
                  <h2>Filtres</h2>
                  <button type="button" className="recherche-filtres-fermer" onClick={() => setFiltresOuverts(false)} aria-label="Fermer les filtres">
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>

                <fieldset>
                  <legend>Disponibilité</legend>
                  <label className="recherche-filtre-ligne">
                    <input type="checkbox" checked={filtres.stock} onChange={(event) => aller({ stock: event.target.checked })} />
                    <span>En stock</span>
                    <small>{nombre.format(facettes.en_stock)}</small>
                  </label>
                </fieldset>

                {facettes.rayons.length > 0 && (
                  <fieldset>
                    <legend>Rayons</legend>
                    {facettes.rayons.map((rayon) => (
                      <label key={rayon.id} className="recherche-filtre-ligne">
                        <input
                          type="radio"
                          name="rayon"
                          checked={filtres.rayon === rayon.id}
                          onChange={() => aller({ rayon: rayon.id })}
                        />
                        <span>{rayon.name}</span>
                        <small>{nombre.format(rayon.count)}</small>
                      </label>
                    ))}
                    {filtres.rayon && (
                      <button type="button" className="recherche-filtre-tous" onClick={() => retirer("rayon")}>Tous les rayons</button>
                    )}
                  </fieldset>
                )}

                {facettes.marques.length > 0 && (
                  <fieldset>
                    <legend>Marques</legend>
                    {marques.map((marque) => (
                      <label key={marque.id} className="recherche-filtre-ligne">
                        <input
                          type="radio"
                          name="marque"
                          checked={filtres.marque === marque.id}
                          onChange={() => aller({ marque: marque.id })}
                        />
                        <span>{marque.name}</span>
                        <small>{nombre.format(marque.count)}</small>
                      </label>
                    ))}
                    {facettes.marques.length > MARQUES_VISIBLES && (
                      <button type="button" className="recherche-filtre-tous" onClick={() => setToutesMarques((v) => !v)}>
                        {toutesMarques ? "Moins de marques" : `Les ${facettes.marques.length} marques`}
                      </button>
                    )}
                    {filtres.marque && (
                      <button type="button" className="recherche-filtre-tous" onClick={() => retirer("marque")}>Toutes les marques</button>
                    )}
                  </fieldset>
                )}

                <fieldset>
                  <legend>Prix maximum</legend>
                  <form className="recherche-filtre-prix" onSubmit={appliquerPrix}>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={prixSaisi}
                      onChange={(event) => setPrixSaisi(event.target.value.replace(/[^\d.,]/g, ""))}
                      placeholder={facettes.prix ? `${Math.ceil(facettes.prix.max)} €` : "€"}
                      aria-label="Prix maximum en euros"
                    />
                    <button type="submit">OK</button>
                  </form>
                  {facettes.prix && (
                    <small className="recherche-filtre-aide">
                      De {euros.format(facettes.prix.min)} à {euros.format(facettes.prix.max)}
                    </small>
                  )}
                </fieldset>
              </aside>

              <div className="min-w-0">
                <div className="recherche-barre">
                  <button type="button" className="recherche-barre-filtres" onClick={() => setFiltresOuverts(true)}>
                    <SlidersHorizontal size={16} aria-hidden="true" /> Filtres{actifs.length > 0 && ` (${actifs.length})`}
                  </button>
                  <div className="recherche-actifs">
                    {actifs.map((filtre) => (
                      <span key={filtre.type} className="recherche-actif" data-epingle={estEpingle(epingles, filtre.type, filtre.valeur)}>
                        {filtre.libelle}
                        <BoutonEpingle filtre={filtre} epingles={epingles} />
                        <button type="button" onClick={() => retirer(filtre.type)} aria-label={`Retirer le filtre ${filtre.libelle}`}>
                          <X size={14} aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                    {actifs.length > 1 && (
                      <button type="button" className="recherche-actifs-tout" onClick={() => navigate(urlRecherche(q, {}, { tri }))}>
                        Tout effacer
                      </button>
                    )}
                  </div>
                  <label className="recherche-tri">
                    Trier
                    <select value={tri} onChange={(event) => navigate(urlRecherche(q, filtres, { tri: event.target.value }))}>
                      <option value="pertinence">Pertinence</option>
                      <option value="prix_asc">Prix croissant</option>
                      <option value="prix_desc">Prix décroissant</option>
                    </select>
                  </label>
                </div>

                {actifs.length > 0 && epingles.length === 0 && (
                  <p className="recherche-astuce">
                    <Pin size={13} aria-hidden="true" /> Épinglez un filtre pour le garder dans vos prochaines recherches.
                  </p>
                )}

                {chargement && !donnees ? (
                  <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 8 }, (_, i) => (
                      <div key={i} className="h-72 rounded-lg squelette-neon-clair" />
                    ))}
                  </div>
                ) : produits.length === 0 ? (
                  <div className="py-16 text-center text-gray-600">
                    <p className="text-lg font-semibold">Aucun produit ne correspond.</p>
                    <p className="mt-1 text-sm">
                      {actifs.length > 0
                        ? "Retirez un filtre, ou essayez un autre mot."
                        : "Essayez un autre mot, une marque ou une référence."}
                    </p>
                  </div>
                ) : (
                  <div className={`grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 ${chargement ? "opacity-60" : ""}`}>
                    {produits.map((produit) => (
                      <AxeProductCard key={produit.id} product={produit} />
                    ))}
                  </div>
                )}

                {chargement && donnees && (
                  <p className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Mise à jour…
                  </p>
                )}

                {dernierePage > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-4">
                    <button
                      type="button"
                      onClick={() => { navigate(urlRecherche(q, filtres, { tri, page: page - 1 })); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      disabled={page <= 1}
                      className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm shadow-sm hover:bg-gray-50 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" /> Précédent
                    </button>
                    <span className="text-sm text-gray-600">Page {page} sur {dernierePage}</span>
                    <button
                      type="button"
                      onClick={() => { navigate(urlRecherche(q, filtres, { tri, page: page + 1 })); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                      disabled={page >= dernierePage}
                      className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm shadow-sm hover:bg-gray-50 disabled:opacity-40"
                    >
                      Suivant <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
