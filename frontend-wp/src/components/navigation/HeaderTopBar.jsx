// src/components/navigation/HeaderTopBar.jsx
// ═══════════════════════════════════════════════════════════════════════════
// LE BANDEAU AU-DESSUS DU MENU
// ═══════════════════════════════════════════════════════════════════════════
// À gauche, ce qui fait venir en magasin : le paiement en plusieurs fois, le
// Pass Culture, l'atelier. Ces trois mentions sont déjà au footer (« Paiement »,
// « Services ») : le bandeau les remonte, il n'en invente pas.
//
// ⚠️ « EN MAGASIN ». Le site est une vitrine, il ne vend pas en ligne : un
// « 3× sans frais » sans lieu laisserait croire à un paiement sur le site.
//
// À droite (desktop seulement), les vitrines produits, dont le panneau est posé par `Navigation`, sous tout le
// header. Une vitrine vide (aucun produit en avant, ou action pas encore sur le
// serveur) n'a pas d'entrée.
//
// Sur mobile, une seule mention à la fois, qui tourne : trois côte à côte ne
// tiendraient pas sur 375 px.

import { useEffect, useState } from "react";
import { CreditCard, Heart, Sparkles, Ticket, Wrench, Tag, RefreshCw } from "lucide-react";

import { VITRINES, useVitrine } from "../../hooks/useVitrine";

const MENTIONS = [
  { id: "paiement", Icone: CreditCard, texte: "Paiement en 3× sans frais en magasin dès 149 €" },
  { id: "pass", Icone: Ticket, texte: "Pass Culture accepté" },
  { id: "atelier", Icone: Wrench, texte: "Atelier réparation et réglages" },
];

const DELAI_ROTATION_MS = 4000;

const Mention = ({ Icone, texte }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
    <Icone className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
    {texte}
  </span>
);

const icones = { nouveautes: Sparkles, promotions: Tag, coupsDeCoeur: Heart, occasion: RefreshCw };

export const EntreesVitrines = ({ active, ouvrir, mobile = false }) =>
  Object.values(VITRINES).map(({ id, titre }) => (
    <EntreeVitrine key={id} id={id} titre={titre} Icone={icones[id]}
      ouverte={active === id} onOuvrir={ouvrir} mobile={mobile} />
  ));

const EntreeVitrine = ({ id, Icone, titre, ouverte, onOuvrir, mobile }) => {
  const produits = useVitrine(id);
  if (!produits?.length) return null;

  return (
    <button
      type="button"
      data-vitrine={id}
      onMouseEnter={mobile ? undefined : () => onOuvrir(id)}
      onClick={() => onOuvrir(mobile && ouverte ? null : id)}
      onKeyDown={(e) => {
        if (mobile || !["ArrowDown", "Enter", " "].includes(e.key)) return;
        e.preventDefault();
        onOuvrir(id);
        requestAnimationFrame(() => document.querySelector("#vitrine-panneau a")?.focus());
      }}
      aria-controls={ouverte && !mobile ? "vitrine-panneau" : undefined}
      aria-expanded={ouverte}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border px-3 py-1 font-semibold transition-colors ${
        ouverte
          ? "border-pink-300 bg-pink-500 text-white"
          : "border-pink-400/60 bg-pink-500/15 text-pink-100 hover:border-pink-300 hover:bg-pink-500 hover:text-white"
      }`}
    >
      <Icone className="h-4 w-4" aria-hidden="true" />
      {titre}
    </button>
  );
};

const HeaderTopBar = ({ vitrineOuverte, onOuvrirVitrine }) => {
  const [rang, setRang] = useState(0);

  useEffect(() => {
    const minuterie = setInterval(
      () => setRang((r) => (r + 1) % MENTIONS.length),
      DELAI_ROTATION_MS,
    );
    return () => clearInterval(minuterie);
  }, []);

  const courante = MENTIONS[rang];

  return (
    <div className="border-b border-white/10 bg-gradient-to-r from-pink-600/30 via-gray-950/80 to-cyan-600/30 text-xs font-medium text-white xl:text-sm">
      <div className="container-divi flex h-9 items-center justify-center gap-6 lg:justify-between">
        {/* Mobile et tablette : une mention à la fois */}
        <p className="lg:hidden" aria-live="polite">
          <Mention key={courante.id} {...courante} />
        </p>

        {/* Desktop : toutes */}
        <ul className="hidden items-center gap-5 lg:flex">
          {MENTIONS.map(({ id, ...mention }) => (
            <li key={id}>
              <Mention {...mention} />
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 lg:flex">
          <EntreesVitrines active={vitrineOuverte} ouvrir={onOuvrirVitrine} />
        </div>
      </div>
    </div>
  );
};

export default HeaderTopBar;
