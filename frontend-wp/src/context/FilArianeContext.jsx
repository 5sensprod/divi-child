// src/context/FilArianeContext.jsx
// Le fil d'Ariane d'une page rayon ou produit s'affiche DANS le header, sous
// le menu réduit (16 décembre 2026, demande du propriétaire) : il reste
// visible pendant tout le défilement. La page le déclare par `useFilAriane`,
// le header le lit par `useFilArianeCourant`.

import { createContext, useContext, useEffect, useState } from "react";

const FilArianeContext = createContext({ fil: null, setFil: () => {} });

export function FilArianeProvider({ children }) {
  const [fil, setFil] = useState(null);
  return <FilArianeContext.Provider value={{ fil, setFil }}>{children}</FilArianeContext.Provider>;
}

/** Déclare le fil de la page ; il est retiré quand la page se démonte. */
export function useFilAriane(items) {
  const { setFil } = useContext(FilArianeContext);
  const cle = JSON.stringify(items || null);
  useEffect(() => {
    setFil(items && items.length ? items : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle, setFil]);
  useEffect(() => () => setFil(null), [setFil]);
}

export function useFilArianeCourant() {
  return useContext(FilArianeContext).fil;
}
