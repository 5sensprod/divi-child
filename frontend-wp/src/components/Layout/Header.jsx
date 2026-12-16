import Annonces from "../navigation/Annonces";
import { useCallback, useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useSiteMenu } from "../../context/MenuContext";
import { HEADER_CONFIG } from "../../config/components";
import Navigation from "../navigation/Navigation";
import RechercheHeader from "../Search/RechercheHeader";

const Header = () => {
  const location = useLocation();
  const { menu, loading } = useSiteMenu();
  const [currentTheme, setCurrentTheme] = useState("neon");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const isProductPage = /^\/produit\/[^/]+\/?$/.test(location.pathname);

  const handleSearchOpen = () => setIsSearchOpen(true);
  // Stable : `RechercheHeader` le rappelle à chaque navigation.
  const handleSearchClose = useCallback(() => setIsSearchOpen(false), []);

  // Ctrl+K (ou Cmd+K), et « / » hors d'un champ de saisie, ouvrent la recherche.
  useEffect(() => {
    const handleKeyDown = (e) => {
      const dansUnChamp = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || "") || e.target?.isContentEditable;
      if (((e.ctrlKey || e.metaKey) && e.key === "k") || (e.key === "/" && !dansUnChamp)) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const menuItems = (menu?.items || []).map((item) => ({
    ...item,
    // `true` par défaut dans `useNavigation`. Accessoires conserve
    // volontairement les seuls enfants définis dans le menu publié.
    showCatalogChildren:
      item.title?.trim().toLocaleLowerCase("fr") !== "accessoires",
  }));

  return (
    <header className={isProductPage ? "relative" : "relative axe-avec-annonces"}>
      <div className="z-navigation">
        <Navigation
          menuItems={menuItems}
          siteTitle={HEADER_CONFIG.defaults.siteTitle}
          loading={loading}
          currentTheme={currentTheme}
          fixedCompact={isProductPage}
          onSearchClick={handleSearchOpen}
          {...HEADER_CONFIG.navigation}
        />
      </div>

      {!isProductPage && <Annonces />}

      <RechercheHeader ouvert={isSearchOpen} onFermer={handleSearchClose} />
    </header>
  );
};

export default Header;
