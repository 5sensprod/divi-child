// src/hooks/useTitrePage.js
// ═══════════════════════════════════════════════════════════════════════════
// LE TITRE DE L'ONGLET, PAGE PAR PAGE
// ═══════════════════════════════════════════════════════════════════════════
// `index.html` ne porte qu'un titre fixe : sans ce hook, toutes les pages
// s'appelaient « Axe Musique 100% musique » dans l'onglet, l'historique et les
// favoris.
//
// `titre` vide (page encore en chargement) : on garde le titre du site plutôt
// qu'un « undefined | Axe Musique ». La marque vient toujours EN DERNIER : un
// onglet étroit montre d'abord ce qui distingue la page.
//
// ⚠️ Ce titre est posé par JavaScript : il sert au visiteur, PAS aux moteurs
// qui ne l'exécutent pas. Le titre lu par les robots relève du chantier
// référencement (HTML servi par le serveur).

import { useEffect } from "react";

export const TITRE_SITE = "Axe Musique 100% musique";
const MARQUE = "Axe Musique";

export function useTitrePage(titre) {
  useEffect(() => {
    document.title = titre ? `${titre} | ${MARQUE}` : TITRE_SITE;
  }, [titre]);
}
