import { useEffect, useState } from "react";
import { Clock3, CreditCard, Facebook, Ticket } from "lucide-react";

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

export default function InfosMagasin({ repli = false }) {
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
    <section className={repli ? "axe-infos axe-infos--repli" : "axe-infos"} aria-label="Informations pratiques">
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
          <strong>3 ou 4× sans frais</strong>
        </p>
        <a href="https://www.facebook.com/AxeMusique51" target="_blank"
          rel="noopener noreferrer" aria-label="Facebook Axe Musique (nouvel onglet)">
          <Facebook size={14} fill="currentColor" aria-hidden="true" />
          Facebook
        </a>
      </div>
    </section>
  );
}
