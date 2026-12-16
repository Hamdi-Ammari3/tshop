"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FiChevronRight, FiSliders, FiChevronDown } from "react-icons/fi";
import ProductCard from "./ProductCard";
import "./ProductListing.css";

const PRICE_RANGES = [
    { id: "lt50", label: "Moins de 50", test: (p) => p < 50 },
    { id: "50-150", label: "50 - 150", test: (p) => p >= 50 && p <= 150 },
    { id: "150-500", label: "150 - 500", test: (p) => p > 150 && p <= 500 },
    { id: "500-1000", label: "500 - 1000", test: (p) => p > 500 && p <= 1000 },
    { id: "gt1000", label: "Plus de 1000", test: (p) => p > 1000 },
];

const RATINGS = [4, 3, 2];

const SORTS = [
    { id: "relevance", label: "Pertinence" },
    { id: "price-asc", label: "Prix croissant" },
    { id: "price-desc", label: "Prix décroissant" },
    { id: "rating", label: "Meilleures notes" },
    { id: "newest", label: "Nouveautés" },
];

const createdMs = (p) => {
    const c = p.createdAt;
    if (!c) return 0;
    if (typeof c.toMillis === "function") return c.toMillis();
    if (typeof c.seconds === "number") return c.seconds * 1000;
    return new Date(c).getTime() || 0;
};

function toggle(set, value) {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    return next;
}

/**
 * Category / search results page body: breadcrumb, banner, filter sidebar,
 * sort toolbar and product grid. Filtering and sorting run on the products
 * already loaded; "Voir plus" asks the parent for the next page.
 */
export default function ProductListing({
    crumbs = [],
    eyebrow,
    title,
    description,
    image,
    products,
    subcategories = [],
    hasMore,
    onLoadMore,
    loadingMore,
    empty,
}) {
    const [prices, setPrices] = useState(new Set());
    const [minRating, setMinRating] = useState(0);
    const [subs, setSubs] = useState(new Set());
    const [sellers, setSellers] = useState(new Set());
    const [sort, setSort] = useState("relevance");
    const [filtersOpen, setFiltersOpen] = useState(false);

    const sellerList = useMemo(
        () => [...new Set(products.map((p) => p.storeName).filter(Boolean))].sort(),
        [products]
    );

    const visible = useMemo(() => {
        let list = products.filter((p) => {
            const price = Number(p.price || 0);
            if (prices.size && !PRICE_RANGES.some((r) => prices.has(r.id) && r.test(price))) return false;
            if (minRating && Number(p.rating?.average || 0) < minRating) return false;
            if (subs.size && !subs.has(p.subcategory_slug)) return false;
            if (sellers.size && !sellers.has(p.storeName)) return false;
            return true;
        });
        if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
        if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
        if (sort === "rating") list = [...list].sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0));
        if (sort === "newest") list = [...list].sort((a, b) => createdMs(b) - createdMs(a));
        return list;
    }, [products, prices, minRating, subs, sellers, sort]);

    const activeFilters = prices.size + (minRating ? 1 : 0) + subs.size + sellers.size;
    const resetFilters = () => {
        setPrices(new Set());
        setMinRating(0);
        setSubs(new Set());
        setSellers(new Set());
    };

    return (
        <div className="pl">
            {/* Breadcrumb */}
            <div className="pl-crumbs-bar">
                <nav className="ts-container pl-crumbs" aria-label="Fil d'Ariane">
                    <Link href="/">Accueil</Link>
                    {crumbs.map((c) => (
                        <span key={c} className="pl-crumb">
                            <FiChevronRight />
                            <span>{c}</span>
                        </span>
                    ))}
                    <FiChevronRight />
                    <span className="pl-crumb-current">{title}</span>
                </nav>
            </div>

            {/* Banner */}
            <section className="pl-banner">
                <div className="ts-container pl-banner-inner">
                    <div>
                        {eyebrow && <p className="pl-eyebrow">{eyebrow}</p>}
                        <h1 className="pl-title">{title}</h1>
                        {description && <p className="pl-desc">{description}</p>}
                    </div>
                    {image && (
                        <div className="pl-banner-img">
                            <img src={image} alt="" />
                        </div>
                    )}
                </div>
            </section>

            <main className="ts-container pl-main">
                {products.length === 0 ? (
                    empty
                ) : (
                    <div className="pl-layout">
                        {/* Filters */}
                        <aside className="pl-aside">
                            <div className="pl-filters">
                                <button
                                    type="button"
                                    className="pl-filters-head"
                                    onClick={() => setFiltersOpen((o) => !o)}
                                    aria-expanded={filtersOpen}
                                >
                                    <FiSliders />
                                    <h2>Filtres{activeFilters > 0 ? ` (${activeFilters})` : ""}</h2>
                                    <FiChevronDown className={`pl-filters-chevron ${filtersOpen ? "is-open" : ""}`} />
                                </button>

                                <div className={`pl-filters-body ${filtersOpen ? "is-open" : ""}`}>
                                    <FilterGroup title="Prix (DT)">
                                        {PRICE_RANGES.map((r) => (
                                            <Check
                                                key={r.id}
                                                label={r.label}
                                                checked={prices.has(r.id)}
                                                onChange={() => setPrices((s) => toggle(s, r.id))}
                                            />
                                        ))}
                                    </FilterGroup>

                                    <FilterGroup title="Note client">
                                        {RATINGS.map((r) => (
                                            <Check
                                                key={r}
                                                label={`${r} étoiles & plus`}
                                                checked={minRating === r}
                                                onChange={() => setMinRating((m) => (m === r ? 0 : r))}
                                            />
                                        ))}
                                    </FilterGroup>

                                    {subcategories.length > 0 && (
                                        <FilterGroup title="Sous-catégorie">
                                            {subcategories.map((s) => (
                                                <Check
                                                    key={s.slug}
                                                    label={s.label}
                                                    checked={subs.has(s.slug)}
                                                    onChange={() => setSubs((x) => toggle(x, s.slug))}
                                                />
                                            ))}
                                        </FilterGroup>
                                    )}

                                    {sellerList.length > 0 && (
                                        <FilterGroup title="Vendeur" last>
                                            {sellerList.map((s) => (
                                                <Check
                                                    key={s}
                                                    label={s}
                                                    checked={sellers.has(s)}
                                                    onChange={() => setSellers((x) => toggle(x, s))}
                                                />
                                            ))}
                                        </FilterGroup>
                                    )}

                                    {activeFilters > 0 && (
                                        <button type="button" className="ts-btn ts-btn-outline ts-btn-sm ts-btn-block" onClick={resetFilters}>
                                            Réinitialiser les filtres
                                        </button>
                                    )}
                                </div>
                            </div>
                        </aside>

                        {/* Results */}
                        <section className="pl-results">
                            <div className="pl-toolbar">
                                <p>
                                    <strong>{visible.length}</strong> produit{visible.length > 1 ? "s" : ""} trouvé{visible.length > 1 ? "s" : ""}
                                </p>
                                <label className="pl-sort">
                                    <span>Trier par :</span>
                                    <select value={sort} onChange={(e) => setSort(e.target.value)}>
                                        {SORTS.map((o) => (
                                            <option key={o.id} value={o.id}>
                                                {o.label}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>

                            {visible.length === 0 ? (
                                <div className="pl-none">
                                    <p>Aucun produit ne correspond à ces filtres.</p>
                                    <button type="button" className="ts-btn ts-btn-outline" onClick={resetFilters}>
                                        Réinitialiser les filtres
                                    </button>
                                </div>
                            ) : (
                                <div className="pl-grid">
                                    {visible.map((p) => (
                                        <ProductCard key={p.id} product={p} />
                                    ))}
                                </div>
                            )}

                            {hasMore && (
                                <div className="pl-more">
                                    <button type="button" className="pl-more-btn" onClick={onLoadMore} disabled={loadingMore}>
                                        {loadingMore ? "Chargement..." : "Voir plus de produits"}
                                    </button>
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </main>
        </div>
    );
}

function FilterGroup({ title, children, last }) {
    return (
        <div className={`pl-group ${last ? "is-last" : ""}`}>
            <h3>{title}</h3>
            <div className="pl-group-items">{children}</div>
        </div>
    );
}

function Check({ label, checked, onChange }) {
    return (
        <label className="pl-check">
            <input type="checkbox" checked={checked} onChange={onChange} />
            <span>{label}</span>
        </label>
    );
}
