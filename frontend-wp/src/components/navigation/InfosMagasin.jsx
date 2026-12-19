import { useEffect, useState } from "react";
import { Clock3, CreditCard, Facebook, Instagram, Ticket } from "lucide-react";
import { PROFILS_MAGASIN } from "../../config/videosMagasin";

const jourParis = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  timeZone: "Europe/Paris",
});

function horairesDuJour() {
  switch (jourParis.format(new Date())) {
    case "dimanche":
      return "Fermé";
    case "lundi":
      return "15h30–19h";
    default:
      return "10h–12h / 14h–19h";
  }
}

export default function InfosMagasin() {
  const [horaires, setHoraires] = useState(horairesDuJour);

  useEffect(() => {
    const actualiser = () => setHoraires(horairesDuJour());
    const timer = setInterval(actualiser, 30000);
    document.addEventListener("visibilitychange", actualiser);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", actualiser);
    };
  }, []);

  return (
    <section className="axe-infos" aria-label="Informations pratiques">
      <div className="container-divi">
        <p className="axe-horaires">
          <Clock3 size={15} aria-hidden="true" />
          Aujourd’hui <strong>{horaires}</strong>
        </p>
        <p className="axe-paiements">
          <CreditCard size={15} aria-hidden="true" />
          <span>En magasin</span>
          <strong className="hidden md:inline">Carte bancaire</strong>
          <strong className="md:hidden">CB</strong>
          <Ticket size={15} aria-hidden="true" />
          <strong>Pass Culture</strong>
          <strong>3× sans frais dès 149 €</strong>
        </p>
        <div className="axe-infos-reseaux">
          <a href={PROFILS_MAGASIN.Facebook} target="_blank"
            rel="noopener noreferrer" aria-label="Facebook Axe Musique (nouvel onglet)">
            <Facebook size={14} fill="currentColor" aria-hidden="true" />
            <span>Facebook</span>
          </a>
          <a href={PROFILS_MAGASIN.Instagram} target="_blank"
            rel="noopener noreferrer" aria-label="Instagram Axe Musique (nouvel onglet)">
            <Instagram size={14} aria-hidden="true" />
            <span>Instagram</span>
          </a>
        </div>
      </div>
    </section>
  );
}
