// src/hooks/MesureAudience.jsx
// ═══════════════════════════════════════════════════════════════════════════
// LE COMPTEUR DE VISITES — UN SIGNAL PAR PAGE AFFICHÉE
// ═══════════════════════════════════════════════════════════════════════════
// Lot W2, 16 décembre 2026. À chaque changement de page de la SPA, un
// `navigator.sendBeacon` part vers `/server/api/hit.php` (dépôt PocketApp,
// `server/api/hit.php`), qui n'écrit que des compteurs par jour : pages,
// sources, appareils. Une navigation interne ne touche jamais le serveur —
// c'est pour ça que la mesure est ici et non dans le PHP qui sert la page.
//
// ─── CE QUI PART, ET RIEN D'AUTRE ──────────────────────────────────────────
//   chemin    le chemin de la page, SANS la requête (`?page=2`, filtres)
//   referrer  l'ORIGINE seule de la page précédente — à la première page,
//             celle de `document.referrer` (« https://www.google.com ») ;
//             ensuite, celle du site, qui dit « navigation interne »
//
// Aucun cookie, aucun stockage sur l'appareil, aucun identifiant : c'est ce
// qui dispense le site de bannière (exemption CNIL). Ne pas en ajouter.
//
// Une page vue = un CHEMIN nouveau : passer de la page 1 à la page 2 d'un rayon
// ne compte pas une seconde vue. Le signal ne part qu'en production — en
// développement, `hit.php` le refuserait de toute façon (origine).

import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const ADRESSE_HIT = "/server/api/hit.php";

/** L'origine d'une adresse (« https://www.google.com »), ou "". */
function origineDe(adresse) {
  if (!adresse) return "";
  try {
    return new URL(adresse).origin;
  } catch {
    return "";
  }
}

function envoyer(chemin, referrer) {
  const corps = JSON.stringify({ chemin, referrer });
  try {
    // `text/plain` : un type « simple », qui ne déclenche jamais de requête
    // préalable. `hit.php` lit le corps brut, il ne regarde pas le type.
    const blob = new Blob([corps], { type: "text/plain;charset=UTF-8" });
    if (navigator.sendBeacon && navigator.sendBeacon(ADRESSE_HIT, blob)) return;
    fetch(ADRESSE_HIT, { method: "POST", body: blob, keepalive: true, credentials: "omit" }).catch(() => {});
  } catch {
    // Une mesure perdue ne doit jamais gêner la visite.
  }
}

export default function MesureAudience() {
  const { pathname } = useLocation();
  // Le dernier chemin compté : en développement, StrictMode rejoue l'effet.
  const dernierChemin = useRef(null);
  // L'origine de la page précédente — `document.referrer` à la première.
  const precedente = useRef(null);

  useEffect(() => {
    if (!import.meta.env.PROD || dernierChemin.current === pathname) return;
    dernierChemin.current = pathname;

    const referrer = precedente.current ?? origineDe(document.referrer);
    precedente.current = window.location.origin;

    // Une page préchargée (prerender) n'est pas une page vue tant que le
    // visiteur ne l'a pas ouverte.
    if (document.prerendering) {
      document.addEventListener("prerenderingchange", () => envoyer(pathname, referrer), { once: true });
      return;
    }
    envoyer(pathname, referrer);
  }, [pathname]);

  return null;
}
