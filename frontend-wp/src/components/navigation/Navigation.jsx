// src/components/Layout/Navigation.jsx
// Version optimisée avec séparation des responsabilités

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { MenuSkeleton } from "../UI/LoadingSkeleton";
import { HEADER_CONFIG } from "../../config/components";
import AxeLogo from "../logo/AxeLogo";
import MobileMenu from "../navigation/MobileMenu";
import "./menuRayons.css";
import { useNavigation } from "../navigation/useNavigation";
import {
  DesktopMenuItem,
  ActionButton,
  CartButton,
  MobileMenuButton,
} from "../navigation/MenuItems";
import MegaMenu from "./MegaMenu";
import HeaderWishlistButton from "../navigation/HeaderWishlistButton";
import HeaderTopBar from "./HeaderTopBar";
import InfosMagasin from "./InfosMagasin";
import { VitrinePanneau } from "./VitrineProduits";

const Navigation = ({
  menuItems = [],
  siteTitle = HEADER_CONFIG.defaults.siteTitle,
  loading = false,
  showSearch = HEADER_CONFIG.navigation.showSearch,
  showCart = HEADER_CONFIG.navigation.showCart,
  cartCount = HEADER_CONFIG.navigation.cartCount,
  scrollThreshold = HEADER_CONFIG.navigation.scrollThreshold,
  currentTheme = "neon",
  fixedCompact = false,
  onSearchClick,
}) => {
  const {
    isScrolled,
    mobileMenuOpen,
    openDropdowns,
    organizedMenu,
    toggleDropdown,
    openSingleDropdown,
    closeMobileMenu,
    toggleMobileMenu,
  } = useNavigation(menuItems);

  const { navigation } = HEADER_CONFIG;
  const compactHeader = fixedCompact || isScrolled;

  // Le bandeau (paiement, Pass Culture, vitrines) ne vit qu'en haut de page :
  // header compact, il se replie et emporte la vitrine ouverte avec lui.
  const afficherBandeau = !compactHeader;
  const [vitrineOuverte, setVitrineOuverte] = useState(null);

  // ── FERMER AVEC UN DÉLAI ─────────────────────────────────────────────────
  // Le bouton est dans le bandeau, le panneau SOUS le menu principal : pour
  // atteindre « Toute la boutique », la souris TRAVERSE la rangée du menu.
  // Fermer à l'entrée de cette rangée fermait donc le panneau à chaque fois,
  // avant qu'on l'atteigne (15 décembre 2026). Quitter le bandeau ou le
  // panneau PLANIFIE la fermeture ; y revenir l'annule. Le délai couvre la
  // traversée, pas davantage : un survol du menu au-delà ferme bien la vitrine.
  const minuterieFermeture = useRef(null);
  const annulerFermeture = () => clearTimeout(minuterieFermeture.current);
  const planifierFermeture = () => {
    annulerFermeture();
    minuterieFermeture.current = setTimeout(() => setVitrineOuverte(null), 350);
  };
  const ouvrirVitrine = (id) => {
    annulerFermeture();
    setVitrineOuverte(id);
  };
  const fermerVitrine = () => {
    annulerFermeture();
    setVitrineOuverte(null);
  };
  useEffect(() => annulerFermeture, []);

  useEffect(() => {
    if (!afficherBandeau) setVitrineOuverte(null);
  }, [afficherBandeau]);

  useEffect(() => {
    if (!vitrineOuverte) return undefined;
    const surTouche = (e) => {
      if (e.key === "Escape") setVitrineOuverte(null);
    };
    document.addEventListener("keydown", surTouche);
    return () => document.removeEventListener("keydown", surTouche);
  }, [vitrineOuverte]);

  // Classes dynamiques optimisées
  //
  // Bandeau affiché : pas de marge haute, il occupe le haut du header, et la
  // marge basse passe de 16 à 8 px. Le total — bandeau 36 px + 80 px + 8 px =
  // 124 px — reste sous le `pt-32` (128 px) des pages boutique et catégorie :
  // rien ne passe dessous.
  const navStateClasses = fixedCompact
    ? `${navigation.styles.background.scrolled} py-0`
    : compactHeader
      ? `${navigation.styles.background.scrolled} ${navigation.styles.padding.scrolled}`
      : `${navigation.styles.background.normal} pb-2`;

  const navClasses = `fixed top-0 left-0 right-0 w-full z-navigation transition-all duration-300 ${navStateClasses}`;

  const heightClasses = fixedCompact
    ? "h-[80px] lg:h-[94px]"
    : compactHeader
      ? navigation.styles.height.scrolled
      : navigation.styles.height.normal;

  return (
    <>
      <nav
        className={navClasses}
        translate="no"
        onMouseLeave={() => vitrineOuverte && planifierFermeture()}
      >
        {afficherBandeau && (
          <HeaderTopBar
            vitrineOuverte={vitrineOuverte}
            onOuvrirVitrine={ouvrirVitrine}
          />
        )}

        <div
          className="container-divi"
          onMouseEnter={() => vitrineOuverte && planifierFermeture()}
        >
          <div
            className={`grid items-center gap-2 xl:gap-4 ${heightClasses} grid-cols-3 lg:grid-cols-[auto_1fr_auto]`}
          >
            {/* GAUCHE - Burger (mobile) + Logo desktop */}
            <div className="flex items-center justify-start">
              <MobileMenuButton
                isOpen={mobileMenuOpen}
                onClick={toggleMobileMenu}
                isScrolled={compactHeader}
              />

              <Link to="/" className="hidden lg:flex flex-shrink-0">
                <AxeLogo
                  theme={currentTheme}
                  isScrolled={compactHeader}
                  isMobile={false}
                  width={fixedCompact ? 118 : undefined}
                  className="transition-all duration-500 hover:scale-105"
                  style={{ transformOrigin: "left center" }}
                />
              </Link>
            </div>

            {/* CENTRE - Logo mobile / Menu desktop */}
            <div className="justify-self-center lg:justify-self-stretch flex items-center">
              {/* Logo mobile */}
              <Link to="/" className="lg:hidden block" aria-label="Accueil">
                <AxeLogo
                  theme={currentTheme}
                  isScrolled={compactHeader}
                  isMobile={true}
                  width={fixedCompact ? 90 : undefined}
                  className="transition-all duration-500 hover:scale-105"
                />
              </Link>

              {/* Menu desktop */}
              <div className="hidden lg:flex items-center justify-center flex-1 space-x-0 xl:space-x-1 2xl:space-x-4 nav-dropdown-container">
                {loading ? (
                  <MenuSkeleton />
                ) : (
                  <>

                    {organizedMenu.map((item) => (
                      <MegaMenu
                        key={item.id}
                        item={item}
                        isOpen={!vitrineOuverte && openDropdowns.has(item.id)}
                        onToggle={() => !vitrineOuverte && openSingleDropdown(item.id)}
                        onClose={() => toggleDropdown(item.id)}
                      />
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* DROITE - Actions */}
            <div className="flex items-center justify-end space-x-1 xl:space-x-3">
              {showSearch && (
                <ActionButton
                  icon={Search}
                  label="Recherche"
                  onClick={onSearchClick}
                />
              )}

              <span
                data-wishlist-header-icon
                className="inline-flex items-center justify-center"
              >
                <HeaderWishlistButton />
              </span>

              {showCart && <CartButton count={cartCount} />}
            </div>
          </div>
        </div>

        {vitrineOuverte && (
          <VitrinePanneau
            key={vitrineOuverte}
            id={vitrineOuverte}
            onMouseEnter={annulerFermeture}
            onClose={fermerVitrine}
          />
        )}

        {/* Header réduit : le bandeau du haut se replie, mais horaires du jour,
            paiements acceptés (Pass Culture, 3 ou 4× sans frais) et Facebook
            restent visibles, sous le menu — info importante pour venir en
            magasin. Pas sur la fiche produit, dont le header est toujours
            réduit et qui réserve juste la hauteur du menu. */}
        {compactHeader && !fixedCompact && <InfosMagasin repli />}
      </nav>

      {/* Menu Mobile */}
      {mobileMenuOpen && (
        <MobileMenu
          menuItems={organizedMenu}
          loading={loading}
          onClose={closeMobileMenu}
          siteTitle={siteTitle}
          config={navigation.mobileMenu}
          currentTheme={currentTheme}
        />
      )}
    </>
  );
};

export default Navigation;
