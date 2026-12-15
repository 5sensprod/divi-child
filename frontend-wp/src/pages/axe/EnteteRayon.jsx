import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Music2 } from "lucide-react";
import { usePhotoRayon } from "../../hooks/usePhotoRayon";
import { fetchOnlineCategories } from "../../services/axeCatalog";
import { useLectureAuto } from "../../hooks/useLectureAuto";
import Background from "../../components/UI/Background";
import Breadcrumb from "../../components/UI/Breadcrumb";
import AxePrice from "../../components/Product/AxePrice";
import Title from "../../components/UI/Title";
import "./enteteRayon.css";

const nom = texte => texte.replace(/^\*\s*/, "").replace(/^GUITARES & BASSES$/, "Guitares & basses")
  .replace(/^Guitares basse$/, "Basses").replace(/^CORDES$/, "Cordes");
const ordre = ["guitares-basses-guitares-electriques", "guitares-folk", "guitares-basses-guitares-classiques",
  "guitares-basse", "amplis", "pedales", "cordes", "ukuleles"];
const lien = rayon => `/categorie-produit/${rayon.slug}`;

function Vignette({ rayon, pret }) {
  const { source, echec } = usePhotoRayon(pret ? rayon.slug : null, rayon.image);
  return (
    <Link to={lien(rayon)}>
      <span className="rayon-visuel">
        {source ? <img key={source} src={source} alt="" onError={echec}
          className={source === rayon.image ? "object-cover" : "object-contain bg-white"} />
          : <Music2 size={30} aria-hidden="true" />}
      </span>
      <strong>{nom(rayon.name)}</strong>
      <small>{rayon.product_count} article{rayon.product_count > 1 ? "s" : ""}</small>
    </Link>
  );
}

export default function EnteteRayon({ data, fil }) {
  const { category, children = [], total } = data;
  const [images, setImages] = useState(null);
  const [index, setIndex] = useState(0);
  const [echecs, setEchecs] = useState([]);
  useEffect(() => {
    let actif = true;
    fetchOnlineCategories().then(d => {
      if (actif) setImages(new Map(d.categories.map(c => [c.id, c.image])));
    }).catch(() => { if (actif) setImages(new Map()); });
    return () => { actif = false; };
  }, []);


  const rayons = children.filter(c => c.slug && c.product_count > 0)
    .map(c => ({ ...c, image: images?.get(c.id) }));
  if (category.slug === "guitares-basses") {
    const rang = c => ordre.includes(c.slug) ? ordre.indexOf(c.slug) : ordre.length;
    rayons.sort((a, b) => rang(a) - rang(b));
  }
  const photos = rayons.filter(c => c.image && !echecs.includes(c.image));
  const courant = photos.length ? photos[index % photos.length] : null;
  const photo = courant?.image || images?.get(category.id);
  const selection = (data.spotlight || []).filter(p => p.image && p.slug && !echecs.includes(p.image));
  const n = selection.length || photos.length;
  const produit = selection[index % n];
  const avancer = sens => setIndex(i => (i + sens + n) % n);
  const auto = useLectureAuto(() => avancer(1), 4000, n > 1);

  return (
    <>
      <section className="rayon-hero page-content relative overflow-hidden pt-32 md:pt-36" ref={auto.ref}>
        <Background variant="ocean-night" opacity={1} animated />
        {photo && !echecs.includes(photo) && (
          <div className="rayon-scene">
            <img key={photo} src={photo} alt="" onError={() => setEchecs(prev => [...prev, photo])} />
          </div>
        )}
        <div className="container-divi relative z-10">
          <Breadcrumb items={fil} />
          <div className="rayon-presentation">
            <Title tag="h1" bold mode="oceanNight" showAnimation={false}>{nom(category.name)}</Title>
            <p>{total} référence{total > 1 ? "s" : ""}{rayons.length > 0 && ` · ${rayons.length} rayon${rayons.length > 1 ? "s" : ""}`}</p>
            {produit ? <Link {...auto.interactions} className="rayon-vedette" to={`/produit/${produit.slug}`}>
              <img src={produit.image} alt="" onError={() => setEchecs(prev => [...prev, produit.image])} />
              <div>
                <small>{produit.featured ? "Coup de cœur" : "Dernières mises en ligne"}</small>
                <strong>{produit.title}</strong>
                <AxePrice product={produit} size="sm" />
              </div>
              <ArrowRight size={19} aria-hidden="true" />
            </Link> : courant && <Link {...auto.interactions} to={lien(courant)}>
              {nom(courant.name)} <ArrowRight size={17} aria-hidden="true" />
            </Link>}
          </div>
          {n > 1 && <div className="rayon-commandes">
            <button type="button" aria-label={produit ? "Produit précédent" : "Rayon précédent"} onClick={() => avancer(-1)}><ChevronLeft /></button>
            {auto.bouton(produit ? "Produits du rayon" : "Diaporama des rayons")}
            <button type="button" aria-label={produit ? "Produit suivant" : "Rayon suivant"} onClick={() => avancer(1)}><ChevronRight /></button>
          </div>}
        </div>
      </section>
      {rayons.length > 0 && <nav aria-label="Rayons" className="bg-white">
        <div className="container-divi">
          <div className="rayon-liste">
            {rayons.map(c => <Vignette key={c.id} rayon={c} pret={images !== null} />)}
          </div>
        </div>
      </nav>}
    </>
  );
}
