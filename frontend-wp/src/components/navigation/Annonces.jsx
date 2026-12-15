import { useEffect, useState } from "react";
import { CreditCard, Pause, Play, Tag, Ticket, Wrench } from "lucide-react";
import { annonces } from "../../config/annonces";
import { fetchCatalogStats } from "../../services/axeCatalog";
import "./annonces.css";

const icones = { paiement: CreditCard, culture: Ticket, atelier: Wrench, promotions: Tag };
const paris = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" });
const aujourdHui = () => paris.format(new Date());

export default function Annonces() {
  const [jour, setJour] = useState(aujourdHui);
  const [nombre, setNombre] = useState(null);
  const [pause, setPause] = useState(false);

  useEffect(() => {
    let actif = true;
    const actualiser = async () => {
      try {
        const stats = await fetchCatalogStats();
        if (actif) setNombre(stats.promotions);
      } catch {
        if (actif) setNombre(null);
      }
    };
    actualiser();
    const timer = setInterval(() => {
      if (aujourdHui() !== jour) {
        setNombre(null);
        setJour(aujourdHui());
      }
    }, 30000);
    return () => {
      actif = false;
      clearInterval(timer);
    };
  }, [jour]);

  const messages = annonces.filter(({ id, texte, debut, fin }) =>
    texte.trim() && (!debut || debut <= jour) && (!fin || jour <= fin) &&
    (id !== "promotions" || (Number.isSafeInteger(nombre) && nombre > 0))
  );
  if (!messages.length) return null;

  const liste = (copie) => (
    <ul aria-hidden={copie} className="axe-annonces-liste">
      {messages.map(({ id, texte, singulier }) => {
        const Icone = icones[id];
        return (
          <li key={id}>
            {Icone && <Icone size={16} aria-hidden="true" />}
            {(nombre === 1 && singulier ? singulier : texte).replace("{nombre}", nombre)}
          </li>
        );
      })}
    </ul>
  );

  return (
    <section className="axe-annonces" aria-label="Annonces du magasin" data-pause={pause}>
      {messages.length > 1 && <button type="button" onClick={() => setPause(!pause)}
        aria-label={pause ? "Relancer le défilement" : "Suspendre le défilement"}>
        {pause ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
      </button>}
      <div className="axe-annonces-fenetre" tabIndex={messages.length > 1 ? 0 : undefined} role="group" aria-label="Informations du magasin">
        <div className="axe-annonces-piste">
          {liste(false)}
          {messages.length > 1 && liste(true)}
        </div>
      </div>
    </section>
  );
}
