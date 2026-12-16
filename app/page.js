"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import HeroSlider from "./components/HeroSlider";
import ProductRail from "./components/ProductRail";
import SellerCTA from "./components/SellerCTA";
import CategoryBlocks from "./components/CategoryBlocks";
import { categories } from "../data/categories";
import { getNewProducts } from "../lib/products";
import { discountPercent } from "../lib/productDisplay";
import "./home.css";

const FEATURED_CATEGORIES = ["mode", "electronique", "maison-cuisine", "beaute-bien-etre"];
const RAIL_SIZE = 10;

// Best sellers, one per category first so the row stays varied.
function pickPopular(products) {
    const sorted = [...products].sort(
        (a, b) => Number(b.stats?.ordersCount || 0) - Number(a.stats?.ordersCount || 0)
    );
    const seen = new Set();
    const first = [];
    const rest = [];
    for (const p of sorted) {
        if (!seen.has(p.category_slug)) {
            seen.add(p.category_slug);
            first.push(p);
        } else {
            rest.push(p);
        }
    }
    return [...first, ...rest].slice(0, RAIL_SIZE);
}

export default function Home() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;
        getNewProducts()
            .then((list) => {
                if (alive) setProducts(list.filter((p) => p.active !== false));
            })
            .catch((err) => console.error(err))
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, []);

    const popular = useMemo(() => pickPopular(products), [products]);
    const offers = useMemo(
        () =>
            products
                .filter((p) => discountPercent(p) > 0)
                .sort((a, b) => discountPercent(b) - discountPercent(a))
                .slice(0, RAIL_SIZE),
        [products]
    );
    const newest = useMemo(() => products.slice(0, RAIL_SIZE), [products]);
    const featured = categories.filter((c) => FEATURED_CATEGORIES.includes(c.slug));

    return (
        <div className="home">
            <HeroSlider />

            <nav aria-label="Catégories de produits" className="ts-container home-chips">
                <div className="home-chips-row">
                    {categories.map((c) => (
                        <Link key={c.slug} href={`/category/${c.slug}`} className="home-chip">
                            {c.label}
                        </Link>
                    ))}
                </div>
            </nav>

            <ProductRail
                id="populaires"
                title="Les favoris du moment"
                subtitle="Mode, tech, maison : une sélection à découvrir."
                products={popular}
                loading={loading}
            />

            {(loading || offers.length > 0) && (
                <div className="home-band">
                    <ProductRail
                        id="offres"
                        title="Les bonnes affaires"
                        subtitle="Des prix réduits dans tous vos univers préférés."
                        products={offers}
                        loading={loading}
                    />
                </div>
            )}

            <SellerCTA />

            <CategoryBlocks
                categories={featured}
                title="À chaque envie, son univers"
                subtitle="Explorez la mode, la tech, la maison et la beauté."
            />

            {(loading || newest.length > 0) && (
                <div className="home-band home-band-top">
                    <ProductRail
                        id="nouveautes"
                        title="Nouveautés"
                        subtitle="Les derniers produits ajoutés par nos vendeurs."
                        products={newest}
                        loading={loading}
                    />
                </div>
            )}
        </div>
    );
}
