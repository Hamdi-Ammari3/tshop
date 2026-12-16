"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { collection, query, where, getDocs, doc, getDoc, orderBy } from "firebase/firestore";
import { DB } from "../../../lib/firebaseConfig";
import ProductCard from "../../components/ProductCard";
import { categories } from "../../../data/categories";
import { displayPhone, telHref, whatsappHref } from "../../../lib/phone";
import { formatCount } from "../../../lib/productDisplay";
import {
    FiPhone, FiPackage, FiLoader, FiChevronRight, FiMessageCircle, FiStar,
    FiShare2, FiShield, FiTruck, FiCalendar, FiSearch,
} from "react-icons/fi";
import "./profile.css";

const yearOf = (ts) => {
    if (!ts) return null;
    if (typeof ts.toDate === "function") return ts.toDate().getFullYear();
    if (typeof ts.seconds === "number") return new Date(ts.seconds * 1000).getFullYear();
    const d = new Date(ts);
    return Number.isNaN(d.getTime()) ? null : d.getFullYear();
};

export default function StoreProfilePage() {
    const { slug } = useParams();

    const [store, setStore] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeCat, setActiveCat] = useState("all");
    const [search, setSearch] = useState("");
    const [shared, setShared] = useState(false);

    useEffect(() => {
        async function loadStore() {
            try {
                const storeSnap = await getDoc(doc(DB, "stores", slug));
                if (!storeSnap.exists()) {
                    setStore(null);
                    return;
                }
                const storeData = { id: storeSnap.id, ...storeSnap.data() };
                setStore(storeData);

                const productsSnap = await getDocs(
                    query(collection(DB, "products"), where("storeId", "==", storeData.id), orderBy("createdAt", "desc"))
                );
                setProducts(
                    productsSnap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => p.active !== false)
                );
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }
        if (slug) loadStore();
    }, [slug]);

    const storeCategories = useMemo(() => {
        const counts = new Map();
        for (const p of products) {
            if (!p.category_slug) continue;
            counts.set(p.category_slug, (counts.get(p.category_slug) || 0) + 1);
        }
        return [...counts.entries()].map(([s, count]) => ({
            slug: s,
            name: categories.find((c) => c.slug === s)?.label || s,
            count,
        }));
    }, [products]);

    const filtered = useMemo(() => {
        let list = products;
        if (activeCat !== "all") list = list.filter((p) => p.category_slug === activeCat);
        const q = search.trim().toLowerCase();
        if (q) list = list.filter((p) => p.name?.toLowerCase().includes(q));
        return list;
    }, [products, activeCat, search]);

    if (loading) {
        return (
            <div className="loading-page">
                <FiLoader className="spin-icon" />
            </div>
        );
    }

    if (!store) {
        return (
            <div className="sp-notfound">
                <h1>Boutique introuvable</h1>
                <p>Cette boutique n'existe pas ou n'est plus active sur T-Shop.</p>
                <Link href="/" className="ts-btn ts-btn-primary">Retour à l'accueil</Link>
            </div>
        );
    }

    const initials = (store.name || "T")
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();
    const ratingCount = Number(store.rating?.count || 0);
    const since = yearOf(store.createdAt);
    const shippingFee = Number(store.shipping_fee ?? 0);

    const handleShare = async () => {
        const url = window.location.href;
        try {
            if (navigator.share) await navigator.share({ title: store.name, url });
            else {
                await navigator.clipboard.writeText(url);
                setShared(true);
                setTimeout(() => setShared(false), 1800);
            }
        } catch {}
    };

    return (
        <div className="sp">
            {/* Breadcrumb */}
            <div className="sp-crumbs-bar">
                <nav className="ts-container sp-crumbs" aria-label="Fil d'Ariane">
                    <Link href="/">Accueil</Link>
                    <FiChevronRight />
                    <span>Boutiques</span>
                    <FiChevronRight />
                    <span className="sp-crumb-current">{store.name}</span>
                </nav>
            </div>

            {/* Cover */}
            <section className="sp-cover">
                <div className="sp-glow sp-glow-a" />
                <div className="sp-glow sp-glow-b" />
                <div className="ts-container sp-cover-inner">
                    <div className="sp-identity">
                        <div className="sp-logo">
                            {store.logo ? <img src={store.logo} alt={store.name} /> : initials}
                        </div>
                        <div className="sp-id-text">
                            <h1>{store.name}</h1>
                            <p className="sp-tagline">{store.description || "Boutique sur T-Shop"}</p>
                            <div className="sp-meta">
                                {ratingCount > 0 && (
                                    <span className="sp-meta-strong">
                                        <FiStar className="sp-star" />
                                        {Number(store.rating.average).toFixed(1)}
                                        <span className="sp-meta-dim">({formatCount(ratingCount)} avis)</span>
                                    </span>
                                )}
                                <span>
                                    <FiPackage />
                                    {products.length} produit{products.length > 1 ? "s" : ""}
                                </span>
                                <span>
                                    <FiTruck />
                                    Livraison partout en Tunisie
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="sp-actions">
                        {store.phone && (
                            <a href={telHref(store.phone)} className="sp-pill sp-pill-primary">
                                <FiPhone /> Appeler
                            </a>
                        )}
                        {store.phone && store.hasWhatsapp && (
                            <a href={whatsappHref(store.phone)} target="_blank" rel="noreferrer" className="sp-pill sp-pill-wa">
                                <FiMessageCircle /> WhatsApp
                            </a>
                        )}
                        <button type="button" onClick={handleShare} className="sp-pill sp-pill-ghost" aria-label="Partager">
                            <FiShare2 />
                            {shared && <span>Lien copié</span>}
                        </button>
                    </div>
                </div>
            </section>

            {/* Trust bar */}
            <div className="sp-trust-bar">
                <div className="ts-container sp-trust">
                    <Trust icon={<FiShield />} label="Paiement" value="À la livraison" />
                    <Trust icon={<FiTruck />} label="Livraison" value={shippingFee > 0 ? `${shippingFee} DT · Toute la Tunisie` : "Gratuite · Toute la Tunisie"} />
                    <Trust icon={<FiPackage />} label="Catalogue" value={`${products.length} produit${products.length > 1 ? "s" : ""}`} />
                    {since && <Trust icon={<FiCalendar />} label="Sur T-Shop depuis" value={`${since}`} />}
                </div>
            </div>

            <main className="ts-container sp-main">
                <div className="sp-layout">
                    <aside className="sp-aside">
                        {store.description && (
                            <div className="sp-box">
                                <h2>À propos</h2>
                                <p className="sp-about">{store.description}</p>
                            </div>
                        )}

                        {store.phone && (
                            <div className="sp-box">
                                <h2>Contact</h2>
                                <a href={telHref(store.phone)} className="sp-contact">
                                    <span className="sp-contact-icon"><FiPhone /></span>
                                    <span>
                                        <small>Téléphone</small>
                                        <strong>{displayPhone(store.phone)}</strong>
                                    </span>
                                </a>
                                {store.hasWhatsapp && (
                                    <a href={whatsappHref(store.phone)} target="_blank" rel="noreferrer" className="sp-contact is-wa">
                                        <span className="sp-contact-icon"><FiMessageCircle /></span>
                                        <span>
                                            <small>WhatsApp</small>
                                            <strong>{displayPhone(store.phone)}</strong>
                                        </span>
                                    </a>
                                )}
                            </div>
                        )}

                        {storeCategories.length > 0 && (
                            <div className="sp-box">
                                <h2>Catégories</h2>
                                <div className="sp-cats">
                                    <button
                                        type="button"
                                        onClick={() => setActiveCat("all")}
                                        className={activeCat === "all" ? "is-active" : ""}
                                    >
                                        <span>Tous les produits</span>
                                        <small>{products.length}</small>
                                    </button>
                                    {storeCategories.map((c) => (
                                        <button
                                            type="button"
                                            key={c.slug}
                                            onClick={() => setActiveCat(c.slug)}
                                            className={activeCat === c.slug ? "is-active" : ""}
                                        >
                                            <span>{c.name}</span>
                                            <small>{c.count}</small>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </aside>

                    <section className="sp-results">
                        <div className="sp-toolbar">
                            <p>
                                <strong>{filtered.length}</strong> produit{filtered.length > 1 ? "s" : ""}
                                {activeCat !== "all" && " dans cette catégorie"}
                            </p>
                            <label className="sp-search">
                                <FiSearch />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Rechercher dans la boutique"
                                    aria-label="Rechercher dans la boutique"
                                />
                            </label>
                        </div>

                        {filtered.length === 0 ? (
                            <div className="sp-empty">
                                <FiPackage />
                                <p className="sp-empty-title">Aucun produit trouvé</p>
                                <p>{products.length ? "Essayez une autre recherche ou catégorie." : "Cette boutique n'a pas encore publié de produits."}</p>
                            </div>
                        ) : (
                            <div className="sp-grid">
                                {filtered.map((p) => (
                                    <ProductCard key={p.id} product={p} />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

function Trust({ icon, label, value }) {
    return (
        <div className="sp-trust-item">
            <span className="sp-trust-icon">{icon}</span>
            <span>
                <small>{label}</small>
                <strong>{value}</strong>
            </span>
        </div>
    );
}
