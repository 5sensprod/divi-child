import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Sparkles, Ticket, CreditCard } from "lucide-react";
import { useVitrine } from "../../hooks/useVitrine";
import { usePaiementFractionne, usePassCulture } from "../../hooks/usePassCulture";
import { paiementFractionne } from "../../config/paiementFractionne";
import { produitsException } from "../../config/produitsException";
import { fetchProductBySlug } from "../../services/axeCatalog";
import { CarrouselBoutiqueSkeleton } from "../UI/LoadingSkeleton";
import AxePrice from "../Product/AxePrice";
import AxeProductImage from "../Product/AxeProductImage";
import AxeFeaturedBadge from "../Product/AxeFeaturedBadge";
import AxeConditionBadge from "../Product/AxeConditionBadge";
import AxeSaleBadge from "../Product/AxeSaleBadge";
import Title from "../UI/Title";
import "./carrouselBoutique.css";

// Les trois listes peuvent contenir la même référence. Préférer les instruments
// disponibles et conserver l'ordre de chaque vitrine à priorité égale.
function selection(listes, erreurs) {
  const vus = new Set();
  const groupes = listes.map((liste) => (liste || [])
    .filter(p => p.image && p.title && p.brand?.name && p.slug && p.price_ttc > 0 && !erreurs.includes(p.image))
    .sort((a, b) => priorite(b) - priorite(a)));
  const resultat = [];
  for (let tour = 0; tour < 2; tour++) {
    groupes.forEach((groupe, index) => {
      const disponibles = groupe.filter(p => !vus.has(p.id) && !vus.has(p.title));
      const produit = disponibles.find(p => p.stock > 0 && !resultat.some(s => s.produit.brand.name === p.brand.name))
        ?? disponibles[0];
      if (!produit) return;
      vus.add(produit.id);
      vus.add(produit.title);
      resultat.push({ produit, nouveaute: index === 0 });
    });
  }
  return resultat;
}

function priorite(p) {
  const instrument = /^(guitare|basse|piano|clavier|batterie|synth|violon|saxophone|trompette|ukul)|\bla guitare\b/i.test(p.title);
  return Number(p.stock > 0) * 4 + Number(instrument) * 2 + Number(!p.commercial_state);
}

// La diapositive pass Culture : un article de la liste, tiré au hasard à chaque
// visite, en DEUXIÈME position. Le texte ne dit que ce qui est vérifié (voir
// config/passCulture.js) ; la fiche produit porte la même mention.
const TEXTE_PASS = "Pass Culture accepté en magasin : 150 € à 18 ans, 50 € à 17 ans, "
  + "jusqu’à la veille de vos 21 ans. Le pass ne se complète pas par un autre paiement.";

// Extrait en texte seul : les images, liens et styles de la fiche ne sont jamais montés.
function extrait(html) {
  if (!html) return "";
  const template = document.createElement("template");
  template.innerHTML = html;
  const contenu = template.content;
  contenu.querySelectorAll("script,style,iframe,noscript").forEach(el => el.remove());
  const paragraphes = [...contenu.querySelectorAll("p")]
    .map(p => p.textContent.replace(/\s+/g, " ").trim()).filter(Boolean);
  const texte = paragraphes[0] || contenu.textContent.replace(/\s+/g, " ").trim();
  const phrase = texte.match(/^.{25,150}?[.!?](?=\s|$)/)?.[0]
    || (texte.length > 150 ? texte.slice(0, 147).replace(/\s+\S*$/, "") + "…" : texte);
  return [phrase, paragraphes[1]?.length <= 55 ? paragraphes[1] : ""].filter(Boolean).join(" ");
}

export default function CarrouselBoutique() {
  const recentes = useVitrine("nouveautes");
  const favoris = useVitrine("coupsDeCoeur");
  const occasions = useVitrine("occasion");
  const pass = usePassCulture();
  const fractionne = usePaiementFractionne();
  const [alea] = useState(Math.random);
  const [erreurs, setErreurs] = useState([]);
  const [horsVitrines, setHorsVitrines] = useState([]);
  const listes = useMemo(() => [recentes, favoris, occasions], [recentes, favoris, occasions]);
  useEffect(() => {
    if (listes.includes(null)) return;
    let actif = true;
    const absents = produitsException.filter(slug => !listes.some(liste => liste.some(p => p.slug === slug)));
    Promise.all(absents.map(slug => fetchProductBySlug(slug).then(d => d.product).catch(() => null)))
      .then(items => { if (actif) setHorsVitrines(items.filter(Boolean)); });
    return () => { actif = false; };
  }, [listes]);

  const slides = useMemo(() => {
    const base = selection(listes, erreurs);
    const pool = [...listes.flat().filter(Boolean), ...horsVitrines];
    for (const slug of produitsException) {
      const produit = pool.find(p => p.slug === slug);
      if (!produit?.image || !produit.title || !produit.brand?.name ||
          !(produit.price_ttc > 0) || erreurs.includes(produit.image)) continue;
      const description = extrait(produit.description);
      if (!description) continue;
      const slide = base.find(s => s.produit.id === produit.id);
      if (slide) slide.description = description;
      else base.push({ produit, description });
    }
    const choisi = pass?.length ? pass[Math.floor(alea * pass.length)] : null;
    if (choisi && !erreurs.includes(choisi.image)) {
      const deja = base.findIndex(s => s.produit.id === choisi.id);
      const slide = deja >= 0 ? base.splice(deja, 1)[0] : { produit: choisi };
      slide.passCulture = true;
      slide.nouveaute = false;
      slide.description = TEXTE_PASS;
      base.splice(Math.min(1, base.length), 0, slide);
    }
    // 3× sans frais (dès 149 €) : un instrument phare, en QUATRIÈME position, sans
    // mensualité (voir config/paiementFractionne.js).
    const phare = fractionne?.filter(p => !erreurs.includes(p.image))
      .filter(p => !base.some(s => s.passCulture && s.produit.id === p.id));
    const instrument = phare?.length ? phare[Math.floor(alea * phare.length)] : null;
    if (instrument) {
      const deja = base.findIndex(s => s.produit.id === instrument.id);
      const slide = deja >= 0 ? base.splice(deja, 1)[0] : { produit: instrument };
      slide.fractionne = true;
      slide.nouveaute = false;
      slide.description = paiementFractionne.texte;
      base.splice(Math.min(3, base.length), 0, slide);
    }
    return base;
  }, [listes, horsVitrines, erreurs, pass, fractionne, alea]);
  const [actif, setActif] = useState(null);
  const [pause, setPause] = useState(false);
  const [survol, setSurvol] = useState(false);
  const [reduit, setReduit] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const debut = useRef(null);
  const index = Math.max(0, slides.findIndex(s => s.produit.id === actif));
  const n = slides.length;

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const changement = () => setReduit(media.matches);
    media.addEventListener("change", changement);
    return () => media.removeEventListener("change", changement);
  }, []);

  useEffect(() => {
    if (pause || survol || reduit || n < 2) return;
    const timer = setTimeout(() => setActif(slides[(index + 1) % n].produit.id), slides[index].description ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [slides, index, n, pause, survol, reduit]);

  if (listes.includes(null)) return <CarrouselBoutiqueSkeleton />;
  if (!n) return null;
  const { produit, nouveaute, description, passCulture, fractionne: enPlusieursFois } = slides[index];
  const choisir = (i) => {
    setActif(slides[(i + n) % n].produit.id);
  };

  return (
    <section className="axe-show" aria-label="Sélection de la boutique" aria-roledescription="carrousel"
      onFocusCapture={e => { if (!e.currentTarget.contains(e.relatedTarget) && e.target.matches(":focus-visible")) setPause(true); }}
      onKeyDown={e => {
        if (e.key === "ArrowLeft") choisir(index - 1);
        if (e.key === "ArrowRight") choisir(index + 1);
      }}
      onTouchStart={e => { debut.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        const dx = e.changedTouches[0].clientX - debut.current;
        if (Math.abs(dx) > 55) choisir(index + (dx < 0 ? 1 : -1));
      }}>
      <div className="axe-show-slide" aria-live={pause || reduit ? "polite" : "off"} aria-atomic="true">
        <div className="axe-show-copy">
          <div className="axe-show-labels">
            {passCulture && <span className="axe-show-pass"><Ticket size={15} aria-hidden="true" /> Pass Culture</span>}
            {enPlusieursFois && <span className="axe-show-pass axe-show-fois"><CreditCard size={15} aria-hidden="true" /> 3× sans frais</span>}
            {nouveaute && <span className="axe-show-new"><Sparkles size={15} aria-hidden="true" /> Nouveauté</span>}
            <AxeFeaturedBadge featured={produit.featured} size="md" />
            <AxeConditionBadge state={produit.commercial_state} size="md" />
            <AxeSaleBadge state={produit.sale_state} size="md" />
          </div>
          <p className="axe-show-brand">{produit.brand.name}</p>
          <Title tag="h2" mode="oceanNight" bold showAnimation={false}>{produit.title}</Title>
          {description && <p className="axe-show-extrait">{description}</p>}
          {enPlusieursFois && <p className="axe-show-mention">{paiementFractionne.mentionLegale}</p>}
          <div className="axe-show-actions">
            <AxePrice product={produit} size="lg" className="axe-show-prix" priceClassName="text-white" />
            <Link to={`/produit/${produit.slug}`} onMouseEnter={() => setSurvol(true)} onMouseLeave={() => setSurvol(false)}>Découvrir le produit <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="axe-show-disc" aria-hidden="true">
          <div key={produit.id} className="axe-show-photo"
            onErrorCapture={() => setErreurs(old => [...old, produit.image])}>
            <AxeProductImage src={produit.image} thumbs={produit.thumbs} taille={400} alt="" />
          </div>
        </div>
      </div>
      {n > 1 && <div className="axe-show-controls">
        <button aria-label="Produit précédent" onClick={() => choisir(index - 1)}><ChevronLeft /></button>
        {slides.map(({ produit: p }, i) => <button key={p.id} className="axe-show-dot"
          aria-label={`Produit ${i + 1} sur ${n} · ${p.title}`} aria-current={index === i ? "true" : undefined}
          onClick={() => choisir(i)} />)}
        <button aria-label="Produit suivant" onClick={() => choisir(index + 1)}><ChevronRight /></button>
        {!reduit && <button aria-label={pause ? "Relancer le carrousel" : "Suspendre le carrousel"}
          onClick={() => setPause(!pause)}>{pause ? <Play /> : <Pause />}</button>}
      </div>}
    </section>
  );
}
