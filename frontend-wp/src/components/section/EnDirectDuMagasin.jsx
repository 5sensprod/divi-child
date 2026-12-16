import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Clapperboard, Facebook, Instagram, Play, X } from "lucide-react";
import selectionInitiale from "../../config/videos-magasin.json";
import { lireVideosMagasin, PROFILS_MAGASIN } from "../../config/videosMagasin";
import { useLectureAuto } from "../../hooks/useLectureAuto";
import "./enDirectDuMagasin.css";

const formatDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });
const videosInitiales = lireVideosMagasin(selectionInitiale);
const icones = { Instagram, Facebook };

function Lecteur({ video, fermer }) {
  const dialogue = useRef(null);
  const [autorise, setAutorise] = useState(false);

  useEffect(() => {
    const element = dialogue.current;
    element.showModal();
    return () => { if (element.open) element.close(); };
  }, []);

  const fermerLecteur = () => {
    dialogue.current.close();
    fermer();
  };

  return (
    <dialog ref={dialogue} className="direct-dialog" aria-labelledby="titre-video"
      onCancel={event => { event.preventDefault(); fermerLecteur(); }}
      onClick={event => { if (event.target === event.currentTarget) fermerLecteur(); }}>
      <div className="direct-dialog-contenu">
        <header>
          <h3 id="titre-video">{video.legende}</h3>
          <button type="button" aria-label="Fermer la vidéo" onClick={fermerLecteur}><X size={21} /></button>
        </header>
        {autorise ? (
          <iframe src={video.embed} title={video.legende} loading="lazy"
            allow="fullscreen; autoplay 'none'" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        ) : (
          <div className="direct-consent">
            <Clapperboard size={28} aria-hidden="true" />
            <p>Le lecteur {video.plateforme} est fourni par Meta et peut utiliser des traceurs.</p>
            <button type="button" onClick={() => setAutorise(true)}>Autoriser et afficher le lecteur</button>
          </div>
        )}
        <footer>
          <a href={video.url} target="_blank" rel="noopener noreferrer">
            Voir sur {video.plateforme} <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          {autorise && <button type="button" onClick={() => setAutorise(false)}>Retirer l’autorisation</button>}
        </footer>
      </div>
    </dialog>
  );
}

export default function EnDirectDuMagasin() {
  const section = useRef(null);
  const piste = useRef(null);
  const declencheur = useRef(null);
  const [videos, setVideos] = useState(videosInitiales);
  const [selection, setSelection] = useState(null);
  const [defilement, setDefilement] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entree]) => {
      if (!entree.isIntersecting) return;
      observer.disconnect();
      fetch("/data/videos-magasin.json", { signal: controller.signal, cache: "no-cache" })
        .then(reponse => reponse.ok ? reponse.json() : null)
        .then(contenu => {
          if (!controller.signal.aborted && Array.isArray(contenu?.videos)) {
            setVideos(lireVideosMagasin(contenu));
          }
        })
        .catch(() => { /* Le lien vers chaque compte reste disponible. */ });
    }, { rootMargin: "400px" });
    observer.observe(section.current);
    return () => { observer.disconnect(); controller.abort(); };
  }, []);

  useEffect(() => {
    const element = piste.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setDefilement(element.scrollWidth - element.clientWidth > 2));
    observer.observe(element);
    return () => observer.disconnect();
  }, [videos]);

  function avancer(sens, animation = true) {
    const element = piste.current;
    if (!element || !element.children[1]) return;
    const limite = element.scrollWidth - element.clientWidth;
    const pas = element.children[1].offsetLeft - element.children[0].offsetLeft;
    const bout = sens > 0 ? element.scrollLeft >= limite - 2 : element.scrollLeft <= 2;
    const left = bout ? (sens > 0 ? 0 : limite) : element.scrollLeft + sens * pas;
    element.scrollTo({ left, behavior: animation ? "smooth" : "instant" });
  }

  const auto = useLectureAuto(() => avancer(1), 6500, defilement && !selection);
  return (
    <section className="direct-magasin" id="en-direct" ref={section} aria-labelledby="titre-direct">
      <div className="container-divi">
        <div className="direct-entete">
          <div>
            <h2 id="titre-direct">En direct du <span>magasin</span></h2>
          </div>
          <div className="direct-profils">
            {Object.entries(PROFILS_MAGASIN).map(([nom, url]) => {
              const Icone = icones[nom];
              return <a key={nom} href={url} target="_blank" rel="noopener noreferrer">
                <Icone size={16} aria-hidden="true" /> {nom}
              </a>;
            })}
          </div>
        </div>

        {videos.length > 0 && (
          <div ref={auto.ref} {...auto.interactions} aria-roledescription="carrousel" aria-label="Vidéos du magasin">
            <ul ref={piste} className="direct-piste">
              {videos.map(video => {
                const Icone = icones[video.plateforme];
                return (
                  <li key={video.url}>
                    <button className="direct-carte" type="button" onClick={event => {
                      declencheur.current = event.currentTarget;
                      setSelection(video);
                    }}>
                      <span className="direct-affiche">
                        <img src={video.vignette} alt="" loading="lazy" decoding="async" width="270" height="480" />
                        <Icone className="direct-plateforme" size={18} role="img" aria-label={video.plateforme} />
                        <span className="direct-play"><Play size={22} fill="currentColor" aria-hidden="true" /></span>
                      </span>
                      <strong>{video.legende}</strong>
                      <time dateTime={video.date}>{formatDate.format(new Date(video.date))}</time>
                    </button>
                  </li>
                );
              })}
            </ul>
            {defilement && <div className="direct-commandes">
              <button type="button" onClick={() => avancer(-1, !auto.reduit)} aria-label="Vidéo précédente"><ChevronLeft size={20} /></button>
              {auto.bouton("Vidéos du magasin")}
              <button type="button" onClick={() => avancer(1, !auto.reduit)} aria-label="Vidéo suivante"><ChevronRight size={20} /></button>
            </div>}
          </div>
        )}
      </div>
      {selection && <Lecteur video={selection} fermer={() => {
        setSelection(null);
        declencheur.current?.focus({ preventScroll: true });
      }} />}
    </section>
  );
}
