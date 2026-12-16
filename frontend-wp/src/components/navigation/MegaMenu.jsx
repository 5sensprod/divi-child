// src/components/navigation/MegaMenu.jsx
import { useState, useRef } from "react";
import { ChevronRight } from "lucide-react";
import { MenuLink } from "./MenuItems";
import { capitalize } from "../../utils/format";

const MegaMenu = ({ item, isOpen, onToggle, onClose }) => {
  const menuRef = useRef(null);
  const [activeChild, setActiveChild] = useState(null);

  if (!item.children?.length) {
    return (
      <MenuLink
        item={item}
        className={`nav-link ${
          item.isActive ? "nav-link-active" : "nav-link-inactive"
        }`}
      />
    );
  }

  const direct = item.reactUrl === "/shop" || item.reactUrl?.startsWith("/categorie-produit/");
  const handleMouseEnter = () => {
    if (!isOpen) onToggle();
  };

  const handleMenuMouseLeave = () => {
    setActiveChild(null);
    onClose();
  };

  const childrenWithKids = item.children.filter((c) => c.children?.length > 0);
  const childrenWithoutKids = item.children.filter((c) => !c.children?.length);
  const hasNestedChildren = childrenWithKids.length > 0;
  const displayedChild = activeChild ?? childrenWithKids[0] ?? null;

  const isCategory = (i) =>
    i.reactUrl?.includes("/categorie-produit/") ||
    i.url?.includes("/categorie-produit/");

  return (
    <div className="relative flex items-center" ref={menuRef}
      onKeyDown={e => {
        if (e.key === "Escape" && isOpen) {
          onClose();
          menuRef.current.querySelector("button")?.focus();
        }
      }}>
      {direct && (
        <MenuLink item={item} className={`nav-link !pr-0 ${
          item.isActive ? "nav-link-active underline decoration-2 underline-offset-8" : "nav-link-inactive"
        }`}
          onClick={() => { if (isOpen) onClose(); }} onMouseEnter={handleMouseEnter} />
      )}
      <button
        aria-label={direct ? `Sous-menu ${item.title}` : undefined}
        aria-expanded={isOpen}
        onClick={isOpen && direct ? onClose : onToggle}
        onMouseEnter={direct ? undefined : handleMouseEnter}
        className={`nav-link nav-link-inactive flex items-center space-x-1 ${direct ? "!pl-1" : ""} ${
          isOpen ? "text-pink-300" : ""
        }`}
      >
        {!direct && <span>{item.title}</span>}
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div
          className="absolute left-0 top-full bg-gray-900/95 backdrop-blur-md border border-white/10 rounded-lg shadow-2xl z-dropdown animate-slide-down flex overflow-hidden"
          onMouseLeave={handleMenuMouseLeave}
          style={
            hasNestedChildren
              ? { width: "min(730px, 69vw)" }
              : { width: "288px", maxWidth: "calc(100vw - 32px)" }
          }
        >
          {/* COLONNE GAUCHE */}
          <div
            className={`flex-shrink-0 py-3 ${
              hasNestedChildren
                ? "w-56 border-r border-white/10"
                : "w-full"
            }`}
          >
            {isCategory(item) && (
              <div className="px-3 pb-2 mb-2 border-b border-white/10">
                <MenuLink
                  item={item}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-pink-300 hover:bg-white/10 hover:text-pink-400 transition-colors rounded-md font-medium"
                  onClick={onClose}
                >
                  ↗ Voir tout {item.title}
                </MenuLink>
              </div>
            )}

            {childrenWithKids.map(child => (
              <div key={child.id} onMouseEnter={() => setActiveChild(child)}
                onFocus={() => setActiveChild(child)}
                className={`mx-1 flex items-center rounded-md text-sm ${displayedChild?.id === child.id ? "bg-white/15 text-pink-300" : "text-white/90 hover:bg-white/10"}`}>
                {isCategory(child) && <MenuLink item={child} onClick={onClose}
                  className="flex-1 py-3 pl-4 hover:underline underline-offset-4" />}
                <button type="button" onClick={() => setActiveChild(child)}
                  aria-label={`Afficher les rayons de ${child.title}`}
                  aria-expanded={displayedChild?.id === child.id}
                  className={`flex min-h-11 min-w-10 items-center justify-between px-3 hover:text-pink-300 ${isCategory(child) ? "" : "flex-1"}`}>
                  {!isCategory(child) && child.title}
                  <ChevronRight className="ml-auto" size={15} />
                </button>
              </div>
            ))}

            {childrenWithoutKids.length > 0 && (
              <>
                {childrenWithKids.length > 0 && (
                  <div className="mx-3 my-2 border-t border-white/10" />
                )}
                {childrenWithoutKids.map((child) => (
                  <MenuLink
                    key={child.id}
                    item={child}
                    className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10 hover:text-pink-300 transition-colors rounded-md mx-1"
                    onClick={onClose}
                  >
                    {capitalize(child.title)}
                  </MenuLink>
                ))}
              </>
            )}
          </div>

          {/* PANNEAU DROIT */}
          {displayedChild && displayedChild.children?.length > 0 && (
            <div className="flex-1 py-3 px-4 min-w-0">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
                <h3 className="text-sm font-semibold text-pink-300">
                  {displayedChild.title}
                </h3>
                {isCategory(displayedChild) && (
                  <MenuLink
                    item={displayedChild}
                    className="text-xs text-pink-300/70 hover:text-pink-300 transition-colors"
                    onClick={onClose}
                  >
                    Voir tout →
                  </MenuLink>
                )}
              </div>

              {(() => {
                const count = displayedChild.children.length;
                const cols = count <= 8 ? 2 : 3;
                return (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: `repeat(${cols}, 1fr)`,
                      gridAutoFlow: "column",
                      gridTemplateRows: `repeat(${Math.ceil(count / cols)}, auto)`,
                      gap: "1px",
                    }}
                  >
                    {displayedChild.children.map((sub) => (
                      <MenuLink
                        key={sub.id}
                        item={sub}
                        className="block px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-pink-300 transition-colors rounded-md"
                        onClick={onClose}
                      >
                        {sub.title}
                      </MenuLink>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MegaMenu;
