// frontend-wp/src/components/Product/AxeProductFilter.jsx
// ═══════════════════════════════════════════════════════════════════════════
// FILTRES DE LA PAGE COURANTE — et la barre le dit
// ═══════════════════════════════════════════════════════════════════════════
// Trois critères, ceux que notre catalogue porte réellement : marque, prix,
// disponibilité. Ni promotion, ni note, ni nouveauté — ces champs n'existent
// pas au contrat, et une facette vide qui ne filtre rien est une promesse
// rompue à chaque clic.
//
// ─── LE PIÈGE, ET LA FAÇON DONT ON LE TRAITE ──────────────────────────────
// La page catégorie est paginée CÔTÉ SERVEUR (24 par page). Ce filtre-ci est
// entièrement client : il ne voit que les produits déjà chargés, donc la page
// affichée. Filtrer « moins de 100 € » sur la page 1 ne dit rien des 300
// produits des pages suivantes.
//
// Le pousser en SQL serait la bonne réponse, et c'est un ticket serveur qui
// n'est pas ouvert. En attendant, la barre ANNONCE sa portée en toutes
// lettres — « parmi les 24 produits de cette page ». Un filtre muet aurait
// laissé croire qu'il porte sur la catégorie entière, ce qui est précisément
// l'erreur qu'on ne veut pas induire.
//
// ─── LES FACETTES ABSENTES DISPARAISSENT ──────────────────────────────────
// Une seule marque sur la page : pas de sélecteur de marque. Tout en stock :
// pas de sélecteur de disponibilité. Un menu à une seule entrée n'est pas un
// filtre, c'est un ornement.

import React, { useEffect, useState } from "react";
import { Loader2, RotateCcw, Search, X } from "lucide-react";

export const DEFAULT_AXE_FILTERS = {
  brand: "",
  availability: "all",
  maxPrice: "",
};

/**
 * Applique les filtres à une liste de produits.
 *
 * Fonction pure, exportée à part : l'état vit dans la page, la barre n'est que
 * l'interface. Aucun effet, donc aucune boucle de rendu possible entre les
 * deux.
 */
export function applyAxeFilters(products, filters) {
  const max = Number.parseFloat(filters.maxPrice);
  const hasMax = Number.isFinite(max);

  return products.filter((product) => {
    if (filters.brand && product.brand?.id !== filters.brand) return false;
    if (filters.availability === "in-stock" && !(product.stock > 0))
      return false;
    if (hasMax && Number(product.price_ttc) > max) return false;
    return true;
  });
}

/** Les marques présentes sur la page, dédoublonnées et triées. */
function brandsOf(products) {
  const map = new Map();
  products.forEach((product) => {
    if (product.brand?.id) map.set(product.brand.id, product.brand.name);
  });
  return [...map.entries()]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
}

const AxeProductFilter = ({
  products,
  filters,
  onChange,
  resultCount,
  hasMultiplePages = false,
  // Recherche DANS le rayon (16 décembre 2026) : elle, est faite par le
  // serveur sur toute la branche — pas sur la page affichée.
  search = "",
  onSearch = null,
  searchTotal = 0,
  searching = false,
}) => {
  const [saisie, setSaisie] = useState(search);
  // L'URL a changé sans la frappe (retour arrière, autre rayon) : on suit.
  useEffect(() => setSaisie(search), [search]);
  useEffect(() => {
    if (!onSearch || saisie.trim() === search) return undefined;
    const attente = setTimeout(() => onSearch(saisie.trim()), 350);
    return () => clearTimeout(attente);
  }, [saisie, search, onSearch]);

  const brands = brandsOf(products);
  const hasStockVariety =
    products.some((product) => product.stock > 0) &&
    products.some((product) => !(product.stock > 0));

  const isActive =
    filters.brand !== "" ||
    filters.availability !== "all" ||
    filters.maxPrice !== "";

  const update = (patch) => onChange({ ...filters, ...patch });

  return (
    <div className="mb-6 rounded-lg bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-4">
        {onSearch && (
          <label className="flex w-full flex-col gap-1 text-xs font-semibold text-gray-800 sm:w-80">
            Rechercher dans ce rayon
            <span className="relative flex items-center">
              {searching && search ? (
                <Loader2 className="pointer-events-none absolute left-3 h-[18px] w-[18px] animate-spin text-pink-600" aria-hidden="true" />
              ) : (
                <Search className="pointer-events-none absolute left-3 h-[18px] w-[18px] text-pink-600" aria-hidden="true" />
              )}
              <input
                type="search"
                value={saisie}
                onChange={(event) => setSaisie(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") onSearch(saisie.trim());
                }}
                placeholder="Nom, marque, référence…"
                enterKeyHint="search"
                className="h-10 w-full rounded-lg border-2 border-slate-300 bg-slate-50 pl-10 pr-9 text-[15px] font-normal text-gray-900 placeholder:text-slate-500 focus:border-pink-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-pink-500/15 [&::-webkit-search-cancel-button]:hidden"
              />
              {saisie && (
                <button
                  type="button"
                  onClick={() => { setSaisie(""); onSearch(""); }}
                  aria-label="Effacer la recherche"
                  className="absolute right-2 rounded p-1 text-gray-400 hover:text-gray-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </span>
          </label>
        )}

        {brands.length > 1 && (
          <label className="flex flex-col gap-1 text-xs text-gray-600">
            Marque
            <select
              value={filters.brand}
              onChange={(event) => update({ brand: event.target.value })}
              className="rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-800"
            >
              <option value="">Toutes</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {hasStockVariety && (
          <label className="flex flex-col gap-1 text-xs text-gray-600">
            Disponibilité
            <select
              value={filters.availability}
              onChange={(event) => update({ availability: event.target.value })}
              className="rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-800"
            >
              <option value="all">Toutes</option>
              <option value="in-stock">En stock</option>
            </select>
          </label>
        )}

        <label className="flex flex-col gap-1 text-xs text-gray-600">
          Prix maximum
          <input
            type="number"
            min="0"
            step="10"
            inputMode="decimal"
            value={filters.maxPrice}
            onChange={(event) => update({ maxPrice: event.target.value })}
            placeholder="€"
            className="w-28 rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-800"
          />
        </label>

        {(isActive || search) && (
          <button
            type="button"
            onClick={() => {
              onChange(DEFAULT_AXE_FILTERS);
              if (search && onSearch) { setSaisie(""); onSearch(""); }
            }}
            className="flex items-center gap-1.5 rounded-md border border-gray-200 px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-gray-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser
          </button>
        )}
      </div>

      {/* La précision sur la page courante n'est utile que lorsque la
          catégorie est réellement répartie sur plusieurs pages. */}
      {search && !searching && (
        <p className="mt-3 text-xs font-medium text-gray-700">
          {searchTotal} produit{searchTotal > 1 ? "s" : ""} pour « {search} » dans tout le rayon.
        </p>
      )}

      {(isActive || hasMultiplePages) && products.length > 0 && (
        <p className="mt-3 text-xs text-gray-500">
          {isActive
            ? hasMultiplePages
              ? `${resultCount} produit${resultCount > 1 ? "s" : ""} parmi les ${products.length} de cette page.`
              : `${resultCount} produit${resultCount > 1 ? "s" : ""} sur ${products.length}.`
            : `Filtre parmi les ${products.length} produits de cette page, pas sur la catégorie entière.`}
        </p>
      )}
    </div>
  );
};

export default AxeProductFilter;
