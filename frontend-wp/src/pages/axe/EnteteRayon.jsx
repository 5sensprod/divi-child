import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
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
  const { source, echec, chargement } = usePhotoRayon(pret ? rayon.slug : null, rayon.image);
  return (
    <Link to={lien(rayon)}>
      <span className={`rayon-visuel${!pret || chargement ? " squelette-neon" : ""}`}>
        {source ? <img key={source} src={source} alt="" onError={echec}
          className={source === rayon.image ? "object-cover" : "object-contain bg-white"} />
          : null}
      </span>
      <strong>{nom(rayon.name)}</strong>
      <small>{rayon.product_count} article{rayon.product_count > 1 ? "s" : ""}</small>
    </Link>
  );
}

// Fondu enchaîné du grand cadre : l'image sortante reste dessous le temps que
// l'entrante apparaisse, au lieu d'être remplacée d'un coup. Pile de deux au
// plus ; la sortante s'efface à la fin de son animation (ou tout de suite si
// le visiteur a demandé moins d'animations : aucune animation ne court alors).
function ImageFondue({ image, className, alt, onError }) {
  const [pile, setPile] = useState([{ image, className, alt }]);
  useEffect(() => {
    setPile(p => (p[p.length - 1].image === image ? p : [p[p.length - 1], { image, className, alt }]));
  }, [image, className, alt]);
  const sans = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const visibles = sans ? pile.slice(-1) : pile;
  return (
    <span className="rayon-fondu">
      {visibles.map((d, i) => {
        const sortante = i < visibles.length - 1;
        return <img key={d.image} src={d.image} alt={sortante ? "" : d.alt}
          className={`${d.className} ${sortante ? "rayon-sortante" : "rayon-entrante"}`}
          onError={sortante ? undefined : onError}
          onAnimationEnd={sortante ? () => setPile(p => p.slice(-1)) : undefined} />;
      })}
    </span>
  );
}

// Le grand cadre de droite suit UNE liste, celle que fait défiler le carrousel,
// pour que l'image et la carte parlent toujours du même article. Ordre retenu :
// 1. les produits mis en avant (`spotlight`, que catalog.php ne remplit qu'avec
//    des produits AYANT une photo, sur toute la branche) ;
// 2. l'image propre de la catégorie ;
// 3. les photos des rayons enfants, puis celles des produits de la page.
// Sans aucune image, pas de cadre : le bandeau se referme sur le titre.
function diapositives({ category, spotlight = [], products = [] }, rayons, imagePropre, echecs) {
  const ok = url => url && !echecs.includes(url);
  const vedettes = spotlight.filter(p => p.slug && ok(p.image))
    .map(p => ({ cle: "p" + p.id, image: p.image, produit: p }));
  if (vedettes.length) return vedettes;
  const vues = new Set();
  const unique = d => ok(d.image) && !vues.has(d.image) && vues.add(d.image);
  return [
    { cle: "c" + category.id, image: imagePropre, scene: true },
    ...rayons.map(r => ({ cle: "r" + r.id, image: r.image, rayon: r, scene: true })),
    ...products.filter(p => p.slug).map(p => ({ cle: "p" + p.id, image: p.image, produit: p, autre: true })),
  ].filter(unique);
}

export default function EnteteRayon({ data, fil }) {
  const { category, children = [] } = data;
  // `total` suit une recherche dans le rayon ; l'en-tête compte le rayon entier.
  const total = data.total_rayon ?? data.total;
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
  const imagePropre = images?.get(category.id);
  const liste = diapositives(data, rayons, imagePropre, echecs);
  const n = liste.length;
  const courante = n ? liste[index % n] : null;
  const produit = courante?.produit;
  // Fond d'ambiance FIXE (il ne défile pas, donc ne contredit jamais le cadre) :
  // l'image de la catégorie, sinon celle du premier rayon, et seulement quand
  // le cadre ne la montre pas déjà.
  const fond = [imagePropre, ...rayons.map(r => r.image)]
    .find(url => url && !echecs.includes(url));
  const avecFond = fond && !(courante?.scene && courante.image === fond);
  const echec = url => () => setEchecs(prev => [...prev, url]);
  const avancer = sens => setIndex(i => (i + sens + n) % n);
  const auto = useLectureAuto(() => avancer(1), 4000, n > 1);
  const suivante = n > 1 ? liste[(index + 1) % n]?.image : null;
  useEffect(() => { if (suivante) new Image().src = suivante; }, [suivante]);

  const cible = produit ? `/produit/${produit.slug}` : courante?.rayon ? lien(courante.rayon) : null;
  const visuel = courante && (
    <ImageFondue image={courante.image} alt={produit ? produit.title : ""}
      className={courante.scene ? "est-scene" : "est-produit"} onError={echec(courante.image)} />
  );

  return (
    <>
      <section ref={auto.ref}
        className={`rayon-hero page-content relative overflow-hidden pt-32 md:pt-36${courante ? "" : " rayon-hero--sobre"}`}>
        <Background variant="ocean-night" opacity={1} animated />
        {avecFond && (
          <div className="rayon-scene">
            <img src={fond} alt="" onError={echec(fond)} />
          </div>
        )}
        <div className="container-divi relative z-10">
          <Breadcrumb items={fil} />
          <div className="rayon-corps">
            <div className="rayon-presentation">
              <Title tag="h1" bold mode="oceanNight" showAnimation={false}>{nom(category.name)}</Title>
              <p>{total} référence{total > 1 ? "s" : ""}{rayons.length > 0 && ` · ${rayons.length} rayon${rayons.length > 1 ? "s" : ""}`}</p>
              {produit ? <Link {...auto.interactions} className="rayon-vedette" to={cible}>
                {/* Petite photo : la carte se lit seule, sur mobile où le cadre
                    passe au-dessus, comme sur desktop. Même image que le cadre. */}
                <img key={"v" + courante.cle} src={produit.image} alt="" className="rayon-texte"
                  onError={echec(produit.image)} />
                <div key={courante.cle} className="rayon-texte">
                  <small>{produit.featured ? "Coup de cœur" : courante.autre ? "Dans ce rayon" : "Dernières mises en ligne"}</small>
                  <strong>{produit.title}</strong>
                  <AxePrice product={produit} size="sm" />
                </div>
                <ArrowRight size={19} aria-hidden="true" />
              </Link> : courante?.rayon && <Link {...auto.interactions} to={cible}>
                {nom(courante.rayon.name)} <ArrowRight size={17} aria-hidden="true" />
              </Link>}
            </div>
            {courante && <figure className={`rayon-cadre${courante.scene ? " rayon-cadre--scene" : ""}`} {...auto.interactions}>
              {cible ? <Link to={cible} tabIndex={-1} aria-hidden="true">{visuel}</Link> : visuel}
              {n > 1 && <div className="rayon-commandes">
                <button type="button" aria-label={produit ? "Produit précédent" : "Image précédente"} onClick={() => avancer(-1)}><ChevronLeft /></button>
                {auto.bouton(produit ? "Produits du rayon" : "Images du rayon")}
                <button type="button" aria-label={produit ? "Produit suivant" : "Image suivante"} onClick={() => avancer(1)}><ChevronRight /></button>
              </div>}
            </figure>}
          </div>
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
