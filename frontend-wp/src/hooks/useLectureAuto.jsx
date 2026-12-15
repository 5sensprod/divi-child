import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

// Laisser les rangées hors écran au repos et respecter le réglage du système.
export function useLectureAuto(avancer, delai, actif = true) {
  const ref = useRef(null);
  const action = useRef(avancer);
  const [visible, setVisible] = useState(false);
  const [pause, setPause] = useState(false);
  const [interaction, setInteraction] = useState(false);
  const [reduit, setReduit] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => { action.current = avancer; }, [avancer]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const changement = () => setReduit(media.matches);
    media.addEventListener("change", changement);
    return () => media.removeEventListener("change", changement);
  }, []);
  useEffect(() => {
    if (!actif || !ref.current) return;
    const obs = new IntersectionObserver(([entree]) => setVisible(entree.isIntersecting));
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [actif]);

  const lecture = actif && visible && !pause && !interaction && !reduit;
  useEffect(() => {
    if (!lecture || !delai) return;
    const timer = setInterval(() => action.current(), delai);
    return () => clearInterval(timer);
  }, [lecture, delai]);

  return {
    ref, lecture, reduit,
    interactions: {
      onPointerEnter: e => { if (e.pointerType === "mouse") setInteraction(true); },
      onPointerLeave: () => setInteraction(false),
      onTouchStart: () => setInteraction(true),
      onTouchEnd: () => setInteraction(false),
      onTouchCancel: () => setInteraction(false),
      onFocusCapture: e => { if (e.target.matches(":focus-visible")) setPause(true); },
    },
    bouton: nom => actif && !reduit && (
      <button type="button" className="inline-grid h-9 w-9 shrink-0 place-items-center rounded-full border border-current/30 hover:text-pink-400 focus-visible:outline focus-visible:outline-cyan-400"
        aria-label={`${pause ? "Relancer" : "Suspendre"} · ${nom}`}
        onClick={() => setPause(!pause)}>
        {pause ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
    ),
  };
}
