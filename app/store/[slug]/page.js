"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
    FiStar, FiPhone, FiTruck, FiShield, FiHeadphones, FiPackage,
    FiMapPin, FiCheckCircle,
} from "react-icons/fi";
import { usePublicStore } from "../../../context/PublicStoreContext";
import { useStoreLinks } from "./StoreNav";
import StoreProductCard from "./StoreProductCard";
import { displayPhone, telHref } from "../../../lib/phone";

export default function StorePage() {
    const { store, filteredProducts } = usePublicStore();
    const { slug } = useParams();
    const links = useStoreLinks(slug);
    const [category, setCategory] = useState("all");

    const products = useMemo(() => filteredProducts.filter((p) => p.active !== false), [filteredProducts]);
    const categories = useMemo(
        () => Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
        [products]
    );
    const visible = useMemo(
        () => (category === "all" ? products : products.filter((p) => p.category === category)),
        [products, category]
    );

    return (
        <div>
            {/* Hero */}
            <section className="sf-hero">
                <div className="sf-hero-glow" />
                <div className="sf-wrap sf-hero-inner">
                    <span className="sf-hero-badge">
                        <FiStar /> Boutique officielle · Tunisie
                    </span>
                    <h1>Bienvenue chez {store.name}</h1>
                    <p className="sf-hero-desc">
                        {store.description || store.bio || "Découvrez nos meilleurs produits avec livraison rapide partout en Tunisie."}
                    </p>
                    <div className="sf-hero-actions">
                        <a href="#produits" className="sf-hero-btn">Voir les produits</a>
                        {store.phone && (
                            <a href={telHref(store.phone)} className="sf-hero-btn sf-hero-btn-ghost">
                                Commander par téléphone
                            </a>
                        )}
                    </div>
                    <div className="sf-hero-meta">
                        <span><FiPackage /> {products.length} produit{products.length > 1 ? "s" : ""} en ligne</span>
                        <span><FiMapPin /> Livraison partout en Tunisie</span>
                        {store.phone && <span><FiPhone /> {displayPhone(store.phone)}</span>}
                    </div>
                </div>
            </section>

            {/* Trust bar */}
            <div className="sf-trust-bar">
                <div className="sf-wrap sf-trust">
                    <Trust icon={<FiTruck />} title="Livraison rapide" desc="Toute la Tunisie" />
                    <Trust icon={<FiShield />} title="Paiement à la livraison" desc="Payez à la réception" />
                    <Trust icon={<FiCheckCircle />} title="Commande confirmée" desc="Par téléphone" />
                    <Trust icon={<FiHeadphones />} title="Support direct" desc={store.hasWhatsapp ? "Appel & WhatsApp" : "Par téléphone"} />
                </div>
            </div>

            {/* Products */}
            <section id="produits" className="sf-wrap sf-products">
                <div className="sf-products-head">
                    <div>
                        <h2>Nos produits</h2>
                        <p>
                            {visible.length} produit{visible.length > 1 ? "s" : ""} disponible{visible.length > 1 ? "s" : ""}
                        </p>
                    </div>
                    {categories.length > 1 && (
                        <div className="sf-chips">
                            <Chip active={category === "all"} onClick={() => setCategory("all")}>Tout</Chip>
                            {categories.map((c) => (
                                <Chip key={c} active={category === c} onClick={() => setCategory(c)}>{c}</Chip>
                            ))}
                        </div>
                    )}
                </div>

                {visible.length === 0 ? (
                    <div className="sf-empty">
                        <FiPackage />
                        <p className="sf-strong">Aucun produit trouvé</p>
                        <p>{products.length ? "Essayez une autre recherche." : "Cette boutique n'a pas encore publié de produits."}</p>
                    </div>
                ) : (
                    <div className="sf-grid">
                        {visible.map((p) => (
                            <StoreProductCard key={p.id} product={p} href={links.product(p.id)} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

function Trust({ icon, title, desc }) {
    return (
        <div className="sf-trust-item">
            <span className="sf-trust-icon">{icon}</span>
            <span>
                <strong>{title}</strong>
                <small>{desc}</small>
            </span>
        </div>
    );
}

function Chip({ active, onClick, children }) {
    return (
        <button type="button" onClick={onClick} className={`sf-chip ${active ? "is-active" : ""}`}>
            {children}
        </button>
    );
}
