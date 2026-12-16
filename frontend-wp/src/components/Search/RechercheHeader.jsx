// src/components/Search/RechercheHeader.jsx
// ═══════════════════════════════════════════════════════════════════════════
// LA RECHERCHE DU HEADER — un panneau qui descend, pas une modale
// ═══════════════════════════════════════════════════════════════════════════
// Remplace `AxeSearch.jsx` (16 décembre 2026). La loupe, Ctrl+K ou « / »
// font descendre un panneau depuis le haut de la page ; le site reste visible
// dessous, assombri, et un clic dessus le referme.
//
// Le panneau commence SOUS le header — bandeau d'annonces, infos du magasin
// et menu restent visibles — quelle que soit sa hauteur (plein, réduit) :
// `useBasDuHeader` la mesure en continu.
//
// En tapant : les RAYONS et les MARQUES dont le nom répond à la saisie, puis
// six produits classés par pertinence (`catalog.php`, action `search`), puis
// « Voir les N résultats » qui ouvre `/recherche` avec ses filtres. Sans
// saisie : les recherches récentes du poste et les grands rayons.
// Les filtres ÉPINGLÉS s'appliquent déjà à l'aperçu, et le panneau le dit.
//
// Clavier : Entrée ouvre les résultats, Échap referme, ↓ / ↑ parcourent les
// propositions.

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Clock, Loader2, Pin, Search, X } from "lucide-react";

import { rechercherCatalogue } from "../../services/axeCatalog";
import AxePrice from "../Product/AxePrice";
import AxeProductImage from "../Product/AxeProductImage";
import {
  filtresEpingles,
  lireEpingles,
  lireRecentes,
  oublierRecentes,
  retenirRecherche,
  urlRecherche,
} from "../../utils/rechercheFiltres";
import "./rechercheHeader.css";

const GRANDS_RAYONS = [
  { slug: "guitares-basses", nom: "Guitares & basses" },
  { slug: "pianos-claviers", nom: "Pianos & claviers" },
  { slug: "batterie-percussion", nom: "Batterie & percussion" },
  { slug: "home-studio", nom: "Home studio" },
  { slug: "sonorisation-2", nom: "Sonorisation" },
  { slug: "partitions", nom: "Partitions" },
];

const nombre = new Intl.NumberFormat("fr-FR");

function useApercu(saisie) {
  const [etat, setEtat] = useState({ chargement: false, erreur: null, donnees: null });

  useEffect(() => {
    const q = saisie.trim();
    if (q.length < 2) {
      setEtat({ chargement: false, erreur: null, donnees: null });
      return undefined;
    }
    let annule = false;
    setEtat((precedent) => ({ ...precedent, chargement: true, erreur: null }));
    const attente = setTimeout(() => {
      rechercherCatalogue({ q, perPage: 6, suggestions: true, ...filtresEpingles() })
        .then((donnees) => !annule && setEtat({ chargement: false, erreur: null, donnees }))
        .catch((erreur) => !annule && setEtat({ chargement: false, erreur: erreur.message, donnees: null }));
    }, 250);
    return () => {
      annule = true;
      clearTimeout(attente);
    };
  }, [saisie]);

  return etat;
}

/** Le bas du header fixe (menu et bandeau d'annonces), suivi tant que `actif`. */
function useBasDuHeader(actif) {
  const [bas, setBas] = useState(0);
  useLayoutEffect(() => {
    if (!actif) return undefined;
    const elements = () => [...document.querySelectorAll("header nav.z-navigation, header .axe-annonces")];
    const mesurer = () =>
      setBas(Math.max(0, ...elements().map((el) => Math.round(el.getBoundingClientRect().bottom))));
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    elements().forEach((el) => observateur.observe(el));
    window.addEventListener("resize", mesurer);
    // Le header se réduit en douceur (transition) : on remesure à sa fin.
    document.addEventListener("transitionend", mesurer, true);
    return () => {
      observateur.disconnect();
      window.removeEventListener("resize", mesurer);
      document.removeEventListener("transitionend", mesurer, true);
    };
  }, [actif]);
  return bas;
}

export default function RechercheHeader({ ouvert, onFermer }) {
  const [saisie, setSaisie] = useState("");
  const [recentes, setRecentes] = useState(lireRecentes);
  const champ = useRef(null);
  const panneau = useRef(null);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { chargement, erreur, donnees } = useApercu(saisie);
  const basDuHeader = useBasDuHeader(ouvert);
  const epingles = lireEpingles();
  const q = saisie.trim();

  // Ouvert : le champ prend le focus, la page ne défile plus dessous.
  useEffect(() => {
    if (!ouvert) return undefined;
    setRecentes(lireRecentes());
    const focus = requestAnimationFrame(() => champ.current?.focus());
    const debordement = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(focus);
      document.body.style.overflow = debordement;
    };
  }, [ouvert]);

  // Une navigation (clic sur un produit, un rayon…) referme le panneau.
  useEffect(() => {
    onFermer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  if (!ouvert) return null;

  const voirResultats = (texte = q) => {
    if (texte.length < 2) return;
    retenirRecherche(texte);
    navigate(urlRecherche(texte, filtresEpingles()));
  };

  const options = () => [...(panneau.current?.querySelectorAll("[data-option]") || [])];
  const surTouche = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onFermer();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const liste = options();
    if (!liste.length) return;
    event.preventDefault();
    const index = liste.indexOf(document.activeElement);
    if (event.key === "ArrowDown") {
      liste[index < 0 ? 0 : Math.min(liste.length - 1, index + 1)].focus();
    } else if (index <= 0) {
      champ.current?.focus();
    } else {
      liste[index - 1].focus();
    }
  };

  const produits = donnees?.products || [];
  const rayons = donnees?.suggestions?.rayons || [];
  const marques = donnees?.suggestions?.marques || [];
  const total = donnees?.total || 0;
  const aucun = donnees && !chargement && total === 0 && rayons.length === 0;

  return (
    <div className="recherche-header" style={{ top: basDuHeader }} onKeyDown={surTouche}>
      <button
        type="button"
        className="recherche-header-voile"
        aria-label="Fermer la recherche"
        tabIndex={-1}
        onClick={onFermer}
      />
      <div ref={panneau} className="recherche-header-panneau" style={{ maxHeight: `calc(100vh - ${basDuHeader}px - 24px)` }} role="dialog" aria-label="Rechercher dans le catalogue">
        <div className="container-divi">
          <form
            className="recherche-header-champ"
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              voirResultats();
            }}
          >
            {chargement ? (
              <Loader2 className="animate-spin" size={22} aria-hidden="true" />
            ) : (
              <Search size={22} aria-hidden="true" />
            )}
            <input
              ref={champ}
              type="search"
              value={saisie}
              onChange={(event) => setSaisie(event.target.value)}
              placeholder="Guitare folk, Yamaha, cordes 10-46…"
              aria-label="Rechercher un produit, un rayon ou une marque"
              enterKeyHint="search"
              autoComplete="off"
            />
            {saisie && (
              <button type="button" className="recherche-header-effacer" onClick={() => { setSaisie(""); champ.current?.focus(); }}>
                Effacer
              </button>
            )}
            <button type="button" className="recherche-header-fermer" onClick={onFermer} aria-label="Fermer la recherche">
              <X size={20} aria-hidden="true" />
              <kbd>Échap</kbd>
            </button>
          </form>

          {epingles.length > 0 && (
            <p className="recherche-header-epingles">
              <Pin size={13} aria-hidden="true" />
              Filtres épinglés : {epingles.map((e) => e.libelle).join(" · ")}
            </p>
          )}

          <div className="recherche-header-corps">
            {q.length < 2 ? (
              <div className="recherche-header-accueil">
                {recentes.length > 0 && (
                  <section>
                    <h2>
                      Recherches récentes
                      <button type="button" onClick={() => { oublierRecentes(); setRecentes([]); }}>Effacer</button>
                    </h2>
                    <div className="recherche-header-pastilles">
                      {recentes.map((recente) => (
                        <button key={recente} type="button" data-option onClick={() => voirResultats(recente)}>
                          <Clock size={14} aria-hidden="true" /> {recente}
                        </button>
                      ))}
                    </div>
                  </section>
                )}
                <section>
                  <h2>Les grands rayons</h2>
                  <div className="recherche-header-pastilles">
                    {GRANDS_RAYONS.map((rayon) => (
                      <Link key={rayon.slug} data-option to={`/categorie-produit/${rayon.slug}`}>{rayon.nom}</Link>
                    ))}
                  </div>
                </section>
              </div>
            ) : erreur ? (
              <p className="recherche-header-note">La recherche est indisponible pour le moment. {erreur}</p>
            ) : aucun ? (
              <p className="recherche-header-note">
                Aucun produit pour « {q} ». Essayez un autre mot, une marque ou une référence.
                {epingles.length > 0 && " Des filtres épinglés s'appliquent : ils restreignent peut-être trop."}
              </p>
            ) : (
              <div className="recherche-header-resultats">
                {(rayons.length > 0 || marques.length > 0) && (
                  <aside>
                    {rayons.length > 0 && (
                      <section>
                        <h2>Rayons</h2>
                        {rayons.map((rayon) => (
                          <Link key={rayon.id} data-option className="recherche-header-ligne" to={`/categorie-produit/${rayon.slug}`}>
                            <span>{rayon.name}</span>
                            <small>{nombre.format(rayon.count)}</small>
                          </Link>
                        ))}
                      </section>
                    )}
                    {marques.length > 0 && (
                      <section>
                        <h2>Marques</h2>
                        {marques.map((marque) => (
                          <Link
                            key={marque.id}
                            data-option
                            className="recherche-header-ligne"
                            to={urlRecherche(q, { ...filtresEpingles(), marque: marque.id })}
                            onClick={() => retenirRecherche(q)}
                          >
                            <span>{marque.name}</span>
                            <small>{nombre.format(marque.count)}</small>
                          </Link>
                        ))}
                      </section>
                    )}
                  </aside>
                )}

                <section className="recherche-header-produits">
                  <h2>Produits</h2>
                  <div>
                    {produits.map((produit) => (
                      <Link
                        key={produit.id}
                        data-option
                        to={`/produit/${produit.slug || produit.id}`}
                        className="recherche-header-produit"
                        onClick={() => retenirRecherche(q)}
                      >
                        <span className="recherche-header-vignette">
                          <AxeProductImage src={produit.image} thumbs={produit.thumbs} taille={64} alt="" />
                        </span>
                        <span className="recherche-header-texte">
                          {produit.brand?.name && <small>{produit.brand.name}</small>}
                          <strong>{produit.title}</strong>
                          <AxePrice product={produit} size="sm" />
                        </span>
                      </Link>
                    ))}
                    {chargement && produits.length === 0 &&
                      Array.from({ length: 4 }, (_, i) => <span key={i} className="recherche-header-produit squelette-neon-clair" />)}
                  </div>
                  {total > 0 && (
                    <button type="button" data-option className="recherche-header-tout" onClick={() => voirResultats()}>
                      Voir les {nombre.format(total)} résultat{total > 1 ? "s" : ""} pour « {q} »
                      <ArrowRight size={17} aria-hidden="true" />
                    </button>
                  )}
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
