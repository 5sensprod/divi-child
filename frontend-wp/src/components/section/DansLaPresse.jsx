import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Newspaper } from "lucide-react";
import { useLectureAuto } from "../../hooks/useLectureAuto";
import { articles } from "../../config/presse";
import "./presse.css";

const formatDate = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});

// Pochette illustrée, indépendante des visuels des journaux.
function Pochette({ article }) {
  const [a, b, couleur] = article.cover;
  return (
    <div aria-hidden="true" className="presse-art" style={{ "--encre": couleur }}>
      <div className="presse-disque" />
      <div className="presse-pochette">
        <small>AXE MUSIQUE <span>✦</span> {article.date.slice(0, 4)}</small>
        <strong>{a}<br />{b}</strong>
        <svg viewBox="0 0 240 110" fill="none">
          {Array.from({ length: 10 }, (_, i) =>
            <path key={i} d={`M-8 ${35+i*8} C60 ${-45+i*9},95 ${150+i*5},168 ${48+i*7} S235 ${10+i*7},265 ${-6+i*7}`} stroke="currentColor" strokeWidth="4" />
          )}
          <path fill="#ffe484" d="M142 0Q143 26 169 27Q143 28 142 54Q141 28 115 27Q141 26 142 0Z" />
        </svg>
      </div>
    </div>
  );
}

export default function DansLaPresse({ compact = false }) {
  const [index, setIndex] = useState(0);
  const start = useRef(null);
  const move = step => setIndex(i => (i + step + articles.length) % articles.length);
  const auto = useLectureAuto(() => move(1), 6500, articles.length > 1);
  const article = articles[index];
  return (
    <section className={compact ? "presse presse-compacte" : "presse"} id="presse" aria-labelledby="titre-presse" aria-roledescription="carrousel">
      <div className="container-divi">
        <h2 id="titre-presse"><Newspaper aria-hidden="true" />On parle de nous</h2>
        <div ref={auto.ref} {...auto.interactions} className="presse-slider"
          onKeyDown={e => {
            if (e.key === "ArrowRight") move(1);
            if (e.key === "ArrowLeft") move(-1);
          }}
          onTouchStart={e => { auto.interactions.onTouchStart(); start.current = e.touches[0]; }}
          onTouchEnd={e => {
            auto.interactions.onTouchEnd();
            if (!start.current) return;
            const end = e.changedTouches[0];
            const dx = end.clientX - start.current.clientX;
            if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.current.clientY))) move(dx < 0 ? 1 : -1);
            start.current = null;
          }}>
          <article aria-live={auto.lecture ? "off" : "polite"} className="presse-article">
            <Pochette key={article.url} article={article} />
            <div className="presse-texte">
              <div className="presse-pages">
                {articles.map((item, i) => (
                  <div key={item.url} aria-hidden={i !== index}>
                    <div className="presse-source">
                      <strong>{item.media}</strong>
                      <time dateTime={item.date}>{formatDate.format(new Date(item.date))}</time>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.summary}</p>
                  </div>
                ))}
              </div>
              <a href={article.url} target="_blank" rel="noopener noreferrer">
                Lire l’article <ArrowUpRight size={19} aria-hidden="true" />
                <span className="sr-only"> sur {article.media} (nouvel onglet)</span>
              </a>
            </div>
          </article>
          <div className="presse-commandes">
            <button type="button" aria-label="Article précédent" onClick={() => move(-1)}><ChevronLeft /></button>
            {auto.bouton("Revue de presse")}
            <button type="button" aria-label="Article suivant" onClick={() => move(1)}><ChevronRight /></button>
            <span>{index+1} / {articles.length}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
