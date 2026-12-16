"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { FiLoader } from "react-icons/fi";
import { getCategoryProducts } from "../../../lib/products";
import { categories } from "../../../data/categories";
import ProductListing from "../../components/ProductListing";

export default function CategoryPage() {
    const { slug } = useParams();
    const category = categories.find((c) => c.slug === slug);

    const [products, setProducts] = useState([]);
    const [lastDoc, setLastDoc] = useState(null);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    useEffect(() => {
        if (!slug) return;
        let alive = true;
        getCategoryProducts(slug, 30)
            .then((r) => {
                if (!alive) return;
                setProducts(r.products.filter((p) => p.active !== false));
                setLastDoc(r.lastDoc);
                setHasMore(r.hasMore);
            })
            .catch((err) => console.error(err))
            .finally(() => alive && setLoading(false));
        return () => {
            alive = false;
        };
    }, [slug]);

    async function handleLoadMore() {
        if (!lastDoc || loadingMore) return;
        setLoadingMore(true);
        try {
            const next = await getCategoryProducts(slug, 30, lastDoc);
            setProducts((prev) => [...prev, ...next.products.filter((p) => p.active !== false)]);
            setLastDoc(next.lastDoc);
            setHasMore(next.hasMore);
        } finally {
            setLoadingMore(false);
        }
    }

    if (!category) {
        return (
            <div className="pl-empty" style={{ margin: "64px auto", maxWidth: 560 }}>
                <h2>Catégorie introuvable</h2>
                <p>Cette catégorie n'existe pas ou a été retirée.</p>
                <Link href="/" className="ts-btn ts-btn-primary">Retour à l'accueil</Link>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="loading-page">
                <FiLoader className="spin-icon" />
            </div>
        );
    }

    return (
        <ProductListing
            crumbs={["Catégories"]}
            eyebrow="Catégorie"
            title={category.label}
            description={category.description}
            image={category.images?.[0] || category.image}
            products={products}
            subcategories={category.subcategories || []}
            hasMore={hasMore}
            onLoadMore={handleLoadMore}
            loadingMore={loadingMore}
            empty={
                <div className="pl-empty">
                    <h2>Aucun produit disponible</h2>
                    <p>
                        Aucun produit n'a encore été publié dans la catégorie <strong>{category.label}</strong>.
                        Revenez bientôt pour découvrir les nouveautés.
                    </p>
                    <Link href="/" className="ts-btn ts-btn-primary">Découvrir d'autres catégories</Link>
                </div>
            }
        />
    );
}
