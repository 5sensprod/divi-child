import { useEffect, useRef, useState } from "react";

const attributionOSM = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const centreParDefaut = [48.8566, 2.3522];
const sansRepere = [];
let chargementLeaflet;

function chargerLeaflet() {
  if (window.L) return Promise.resolve(window.L);

  if (!chargementLeaflet) {
    const dossier = "https://unpkg.com/leaflet@1.9.4/dist/";
    const feuille = document.createElement("link");
    feuille.rel = "stylesheet";
    feuille.href = dossier + "leaflet.css";
    document.head.appendChild(feuille);

    chargementLeaflet = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = dossier + "leaflet.js";
      script.onload = () => resolve(window.L);
      script.onerror = () => {
        script.remove();
        feuille.remove();
        chargementLeaflet = undefined;
        reject(new Error("Leaflet indisponible"));
      };
      document.head.appendChild(script);
    });
  }

  return chargementLeaflet;
}

export default function LeafletMap({
  center = centreParDefaut,
  zoom = 13,
  markers = sansRepere,
  className = "w-full h-full",
  tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution = attributionOSM,
}) {
  const conteneur = useRef(null);
  const carte = useRef(null);
  const [leaflet, setLeaflet] = useState(null);
  const [latitude, longitude] = center;

  useEffect(() => {
    let monte = true;
    chargerLeaflet()
      .then(bibliotheque => { if (monte) setLeaflet(bibliotheque); })
      .catch(() => { /* L’itinéraire reste disponible sous la carte. */ });
    return () => { monte = false; };
  }, []);

  useEffect(() => {
    if (!leaflet) return;
    const element = conteneur.current;
    const instance = leaflet.map(element, { center: [latitude, longitude], zoom });
    carte.current = instance;

    for (const { position, label, popup } of markers) {
      const options = { title: label, alt: label };
      if (label) {
        const nom = document.createElement("span");
        if (label.trim().toLowerCase() === "axe musique") {
          nom.className = "carte-magasin-signature";
          const axe = document.createElement("span");
          axe.className = "logo-text-axe";
          axe.textContent = "AXE";
          const musique = document.createElement("span");
          musique.className = "logo-text-musique";
          musique.textContent = "MUSIQUE";
          nom.append(axe, " ", musique);
        } else {
          nom.textContent = label;
        }
        options.icon = leaflet.divIcon({
          className: "carte-magasin-repere",
          html: nom,
          iconSize: [76, 44],
          iconAnchor: [38, 49],
          popupAnchor: [0, -47],
        });
      }
      const marker = leaflet.marker(position, options).addTo(instance);
      if (popup) {
        const adresse = document.createElement("span");
        adresse.textContent = popup;
        marker.bindPopup(adresse);
      }
    }

    const dimensions = new ResizeObserver(() => instance.invalidateSize({ pan: false }));
    dimensions.observe(element);
    return () => {
      dimensions.disconnect();
      instance.remove();
      carte.current = null;
    };
  }, [leaflet, latitude, longitude, zoom, markers]);

  useEffect(() => {
    if (!leaflet || !carte.current) return;
    const fond = leaflet.tileLayer(tileUrl, { attribution }).addTo(carte.current);
    return () => { fond.remove(); };
  }, [leaflet, latitude, longitude, zoom, markers, tileUrl, attribution]);

  return <div ref={conteneur} className={className} style={{ height: "100%" }} />;
}
