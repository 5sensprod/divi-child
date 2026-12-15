// src/components/navigation/MobileMenu.jsx
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { MobileMenuItem } from "./MenuItems";
import AxeLogo from "../logo/AxeLogo";
import { MenuSkeleton } from "../UI/LoadingSkeleton";
import { HEADER_CONFIG } from "../../config/components";
import { EntreesVitrines } from "./HeaderTopBar";
import { VitrineRangee } from "./VitrineProduits";

const MobileMenu = ({
  menuItems,
  loading,
  onClose,
  siteTitle,
  config,
  currentTheme,
}) => {
  const [openMobileMenus, setOpenMobileMenus] = useState(new Set());

  const [vitrine, setVitrine] = useState(null);

  useEffect(() => {
    const fermer = (event) => {
      if (event.key !== "Escape") return;
      if (vitrine) {
        document.querySelector(".z-mobile-menu [aria-expanded=true][data-vitrine]")?.focus();
        setVitrine(null);
      } else {
        onClose();
      }
    };
    document.addEventListener("keydown", fermer);
    return () => document.removeEventListener("keydown", fermer);
  }, [vitrine, onClose]);

  const toggleMobileSubmenu = (itemId) => {
    setOpenMobileMenus((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  return (
    <div className="fixed inset-0 z-mobile-menu animate-fade-in">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/80" onClick={onClose} />

      {/* Menu Content */}
      <div
        className={`fixed top-0 left-0 right-0 ${config.background} animate-slide-down flex max-h-[100dvh] flex-col`}
      >
        {/* Header avec logo */}
        <div className="flex shrink-0 items-center justify-between px-4 py-2 border-b border-white/20">
          <AxeLogo
            width="120"
            theme={currentTheme}
            isScrolled={false}
            isMobile={true}
            alt={siteTitle}
          />
          <button
            aria-label="Fermer le menu"
            autoFocus
            onClick={onClose}
            className="p-2 text-white/90 hover:text-pink-300 hover:bg-white/10 rounded-lg transition-colors active:scale-95"
          >
            <X size={24} />
          </button>
        </div>

        {/* Items */}
        <div className={`px-4 py-4 overflow-y-auto`}>
          <div className="mb-4 grid grid-cols-2 gap-2 text-sm text-white empty:hidden [&>button:last-child:nth-child(odd)]:col-span-2 [&>button]:min-h-9">
            <EntreesVitrines mobile active={vitrine} ouvrir={setVitrine} />
          </div>
          {vitrine && <VitrineRangee key={vitrine} id={vitrine} onClose={onClose} />}

          {loading ? (
            <MenuSkeleton />
          ) : (
            <div className="space-y-1">
              {menuItems.map((item) => (
                <MobileMenuItem
                  key={item.id}
                  item={item}
                  openMenus={openMobileMenus}
                  toggleSubmenu={toggleMobileSubmenu}
                  onClose={onClose}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;
