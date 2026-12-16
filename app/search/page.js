"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { FiLoader } from "react-icons/fi";
import { searchProducts } from "../../lib/searchProducts";
import ProductListing from "../components/ProductListing";

function SearchResults() {
    const params = useSearchParams();
    const q = (params.get("q") || "").trim();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let alive = true;
        setLoading(true);
        searchProducts(q)
            .then((list) => alive && setProducts(list.filter((p) => p.active !== false)))
            .catch((err) => console.error(err))
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, [q]);

    if (loading) {
        return (
            <div className="loading-page">
                <FiLoader className="spin-icon" />
            </div>
        );
    }

    return (
        <ProductListing
            crumbs={["Recherche"]}
            eyebrow="Résultats de recherche"
            title={q ? `« ${q} »` : "Recherche"}
            products={products}
            empty={
                <div className="pl-empty">
                    <h2>Aucun résultat</h2>
                    <p>
                        {q
                            ? <>Aucun produit ne correspond à <strong>{q}</strong>. Essayez un autre mot-clé.</>
                            : "Saisissez un mot-clé dans la barre de recherche."}
                    </p>
                    <Link href="/" className="ts-btn ts-btn-primary">Retour à l'accueil</Link>
                </div>
            }
        />
    );
}

export default function SearchPage() {
    return (
        <Suspense
            fallback={
                <div className="loading-page">
                    <FiLoader className="spin-icon" />
                </div>
            }
        >
            <SearchResults />
        </Suspense>
    );
}
