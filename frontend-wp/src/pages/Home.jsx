import DansLaPresse from "../components/section/DansLaPresse";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import EnDirectDuMagasin from "../components/section/EnDirectDuMagasin";
import Title from "../components/UI/Title";
import AnimatedStats from "../components/UI/AnimatedStats";
import CTASection from "../components/UI/CTASection";
import Background from "../components/UI/Background";
import HeroSlider from "../components/UI/HeroSlider";
import BrandCarousel from "../components/UI/BrandCarousel";
import FeaturedCategoriesSection from "../components/section/FeaturedCategoriesSection";
import VitrineSection from "../components/section/VitrineSection";
import CartesPlusieursFois from "../components/section/CartesPlusieursFois";
import { SITE_INFO } from "../utils/constants";
import { useTitrePage } from "../hooks/useTitrePage";
import "./home.css";

const Home = () => {
  useTitrePage(null);
  const { hash, search } = useLocation();
  const accueil = useRef(null);

  useEffect(() => {
    if (hash !== "#presse") return;
    const page = accueil.current;
    const ancre = page?.querySelector("#presse");
    if (!ancre) return;

    // Les vitrines asynchrones peuvent agrandir la page après le saut initial.
    const aligner = () => ancre.scrollIntoView({ block: "start", behavior: "instant" });
    const dimensions = new ResizeObserver(aligner);
    const evenements = ["wheel", "touchstart", "pointerdown", "keydown"];
    const arreter = () => {
      dimensions.disconnect();
      clearTimeout(delai);
      evenements.forEach(type => window.removeEventListener(type, arreter));
    };
    const delai = setTimeout(arreter, 3000);
    evenements.forEach(type => window.addEventListener(type, arreter, { passive: true }));
    dimensions.observe(page);
    aligner();
    return arreter;
  }, [hash, search]);
  return (
    <div ref={accueil}>
      {/* HERO contrôlé par la page */}
      <section
        id="hero"
        className="page-content relative overflow-hidden min-h-[400px]"
      >
        <Background variant="auto" opacity={1} animated={true} />
        <HeroSlider
          siteTitle={SITE_INFO.title}
          siteDescription={SITE_INFO.description}
        />
      </section>

      <BrandCarousel />
      <FeaturedCategoriesSection />

      <div className="container-divi accueil-vitrines">
        <VitrineSection id="nouveautes" />
        <VitrineSection id="coupsDeCoeur" />
      </div>
      <CartesPlusieursFois />

      <div className="accueil-editorial">
        <div className="container-divi accueil-editorial-grille">
          <DansLaPresse compact />
          <EnDirectDuMagasin />
        </div>
      </div>

      <AnimatedStats />

      {/* Section Contact / CTA */}
      <section
        className="relative py-14 md:py-18 text-white"
        style={{
          backgroundImage: `
            linear-gradient(to bottom, rgba(11, 15, 36, 0.9), rgba(11, 15, 36, 0.95)),
            url('/assets/images/ComfyUI_00291_-gigapixel-art-scale-4_00x-min_1.webp')
          `,
          backgroundSize: "cover, auto",
          backgroundRepeat: "no-repeat, no-repeat",
          backgroundPosition: "center, bottom center",
        }}
      >
        <Background variant="auto" opacity={0.95} animated={true} />

        <div className="container-divi">
          <div className="text-center mb-10 md:mb-12 max-w-3xl mx-auto">
            <Title
              tag="h2"
              className="mb-4"
              animationType="equalizer"
              gradient="ocean"
            >
              En avant la musique ?
            </Title>
            <Title
              tag="p"
              className="mb-4"
              animationType="none"
              gradient="ocean"
              mode="neon"
              solidColor="#fff"
              bold={false}
            >
              Passe essayer, obtenir un conseil, ou comparer avant d'acheter.
            </Title>
          </div>

          <CTASection />
        </div>
      </section>
    </div>
  );
};

export default Home;
