import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useVitrine } from "../../hooks/useVitrine";
import { CarteVitrine } from "./VitrineSection";
import { VitrineMarquesSkeleton } from "../UI/LoadingSkeleton";
import "./vitrineMarques.css";

// La source des coups de cœur et celle des nouveautés sont déjà triées
// par date de mise en ligne. Conserver cet ordre dans chaque groupe.
function grouper(favoris, derniers) {
  const groupes = new Map();
  for (const p of [...favoris, ...derniers]) {
    const marque = p.brand;
    if (!marque?.id || !marque.name || !p.image || !p.slug || !p.title || !(p.price_ttc > 0)) continue;
    if (!groupes.has(marque.id)) groupes.set(marque.id, { marque, articles: [] });
    const { articles } = groupes.get(marque.id);
    if (articles.length < 4 && !articles.some(a => a.id === p.id || a.title === p.title)) articles.push(p);
  }
  return [...groupes.values()]
    .filter(g => g.articles.length >= 3)
    .sort((a, b) => Number(Boolean(b.marque.image)) - Number(Boolean(a.marque.image))
      || b.articles.length - a.articles.length);
}

function Logo({ marque }) {
  const [absent, setAbsent] = useState(false);
  return marque.image && !absent
    ? <img src={marque.image} alt={marque.name} onError={() => setAbsent(true)} />
    : <span>{marque.name}</span>;
}

export default function VitrineMarques() {
  const favoris = useVitrine("coupsDeCoeur", 48);
  const derniers = useVitrine("nouveautes", 48);
  const groupes = useMemo(() => grouper(favoris || [], derniers || []), [favoris, derniers]);
  const [id, setId] = useState(null);
  const [pause, setPause] = useState(false);
  const [survol, setSurvol] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduit, setReduit] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const section = useRef(null);
  const logos = useRef(null);
  const index = Math.max(0, groupes.findIndex(g => g.marque.id === id));
  const courant = groupes[index];
  const n = groupes.length;
  // Les deux listes lues : avant, c'est le squelette qui est monté, et la
  // section (donc `section.current`) n'existe pas encore. Observer sans
  // attendre plantait dès que les coups de cœur arrivaient avant les
  // nouveautés (16 décembre 2026).
  const pret = favoris !== null && derniers !== null;

  useEffect(() => {
    if (!n || !pret || !section.current) return;
    const obs = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    obs.observe(section.current);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const changement = () => setReduit(media.matches);
    media.addEventListener("change", changement);
    return () => {
      obs.disconnect();
      media.removeEventListener("change", changement);
    };
  }, [n, pret]);

  useEffect(() => {
    if (n < 2 || !visible || pause || survol || reduit) return;
    const timer = setTimeout(() => setId(groupes[(index + 1) % n].marque.id), 4500);
    return () => clearTimeout(timer);
  }, [groupes, index, n, visible, pause, survol, reduit]);

  useEffect(() => {
    const liste = logos.current;
    const bouton = liste?.children[index];
    if (!bouton) return;
    liste.scrollTo({
      left: bouton.offsetLeft - (liste.clientWidth - bouton.offsetWidth) / 2,
      behavior: reduit ? "instant" : "smooth",
    });
  }, [index, n, reduit]);

  if (!pret) return <VitrineMarquesSkeleton />;
  if (!courant) return null;
  const choisir = i => {
    setId(groupes[(i + n) % n].marque.id);
  };

  return (
    <section className="axe-marques" ref={section} aria-label="Marques à découvrir"
      aria-roledescription="carrousel"
      onFocusCapture={e => { if (e.target.matches(":focus-visible")) setPause(true); }}
      onPointerEnter={e => { if (e.pointerType === "mouse") setSurvol(true); }}
      onPointerLeave={() => setSurvol(false)}>
      <div className="container-divi">
        <div className="axe-marques-entete">
          <div>
            <h2>Marques à découvrir</h2>
            <p>Les nouveautés et coups de cœur du magasin</p>
          </div>
          {n > 1 && <div className="axe-marques-commandes">
            <button type="button" aria-label="Marque précédente" onClick={() => choisir(index - 1)}><ChevronLeft /></button>
            {!reduit && <button type="button" aria-label={pause ? "Relancer le défilement des marques" : "Suspendre le défilement des marques"}
              onClick={() => setPause(!pause)}>{pause ? <Play /> : <Pause />}</button>}
            <button type="button" aria-label="Marque suivante" onClick={() => choisir(index + 1)}><ChevronRight /></button>
          </div>}
        </div>
        <div className="axe-marques-logos" ref={logos}>
          {groupes.map(({ marque }, i) => (
            <button key={marque.id} type="button" aria-pressed={i === index}
              onClick={() => choisir(i)} onKeyDown={e => {
                if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
                e.preventDefault();
                const suivant = (i + (e.key === "ArrowRight" ? 1 : -1) + n) % n;
                choisir(suivant);
                logos.current.children[suivant].focus({ preventScroll: true });
              }}>
              <Logo marque={marque} />
            </button>
          ))}
        </div>
        <div className="axe-marques-produits" key={courant.marque.id}
          aria-label={courant.marque.name} role="group" aria-live={pause || reduit ? "polite" : "off"}>
          {courant.articles.map(produit => <CarteVitrine key={produit.id} produit={produit} />)}
        </div>
      </div>
    </section>
  );
}
