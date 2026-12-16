"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    FiSearch, FiShoppingCart, FiPhone, FiGlobe, FiLoader, FiMessageCircle,
    FiEye, FiCopy, FiCheck, FiX, FiMinus, FiPlus, FiTrash2,
} from "react-icons/fi";
import { usePublicStore } from "../../../context/PublicStoreContext";
import { useAuth } from "../../../context/AuthContext";
import { formatPrice } from "../../../lib/productDisplay";
import { displayPhone, telHref, whatsappHref } from "../../../lib/phone";
import "./store.css";

const StoreUIContext = createContext({ openCart: () => {} });
export const useStoreUI = () => useContext(StoreUIContext);

// Links inside a store site differ between localhost (/store/slug/...) and the
// production subdomain (slug.tunishop.com/...).
export function useStoreLinks(slug) {
    const [isLocal, setIsLocal] = useState(false);
    useEffect(() => {
        setIsLocal(window.location.hostname === "localhost");
    }, []);
    const base = isLocal ? `/store/${slug}` : "";
    return {
        home: base || "/",
        cart: `${base}/cart`,
        checkout: `${base}/checkout`,
        product: (id) => `${base}/product/${id}`,
    };
}

export default function StoreShell({ children }) {
    const { store, cart, cartCount, cartSubtotal, shippingFee, cartTotal, search, setSearch, loading, storeFetched, updateCartQuantity, removeFromCart } =
        usePublicStore();
    const { user } = useAuth();
    const { slug } = useParams();
    const router = useRouter();
    const links = useStoreLinks(slug);

    const [cartOpen, setCartOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [host, setHost] = useState("");
    const [marketplaceUrl, setMarketplaceUrl] = useState("");

    useEffect(() => {
        const local = window.location.hostname === "localhost";
        const root = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "tunishop.com";
        setHost(local ? `${slug}.${root}` : window.location.host);
        // On a store subdomain, "/" belongs to the store: link the marketplace absolutely.
        setMarketplaceUrl(local ? "" : `https://${root}`);
    }, [slug]);

    // Lock page scroll while the drawer is open
    useEffect(() => {
        document.body.style.overflow = cartOpen ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [cartOpen]);

    if (loading || !storeFetched) {
        return (
            <div className="sf-center">
                <FiLoader className="spin-icon" />
            </div>
        );
    }

    if (!store) {
        return (
            <div className="sf-center sf-notfound">
                <h1>Boutique introuvable</h1>
                <p>Cette boutique n'existe pas ou a été supprimée.</p>
            </div>
        );
    }

    const isOwner = !!user && user.storeId === store.id;
    const initial = (store.name?.[0] || "T").toUpperCase();
    const logo = store.logo ? <img src={store.logo} alt="" /> : initial;

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(`https://${host}`);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {}
    };

    return (
        <StoreUIContext.Provider value={{ openCart: () => setCartOpen(true) }}>
            <div className="sf">
                {isOwner && (
                    <div className="sf-owner">
                        <div className="sf-wrap sf-owner-inner">
                            <span className="sf-owner-title">
                                <FiEye /> Aperçu de votre boutique
                            </span>
                            <span className="sf-owner-dim">Partagez ce lien avec vos clients :</span>
                            <span className="sf-owner-domain">{host}</span>
                            <button type="button" onClick={copyLink} className="sf-owner-copy">
                                {copied ? <FiCheck /> : <FiCopy />}
                                {copied ? "Copié" : "Copier le lien"}
                            </button>
                            <a href={`${marketplaceUrl}/dashboard`} className="sf-owner-back">
                                Retour au tableau de bord
                            </a>
                        </div>
                    </div>
                )}

                <header className="sf-header">
                    <div className="sf-wrap sf-header-row">
                        <Link href={links.home} className="sf-brand">
                            <span className="sf-logo">{logo}</span>
                            <span className="sf-brand-text">
                                <span className="sf-brand-name">{store.name}</span>
                                {host && (
                                    <span className="sf-brand-domain">
                                        <FiGlobe /> {host}
                                    </span>
                                )}
                            </span>
                        </Link>

                        <label className="sf-search sf-search-desktop">
                            <FiSearch />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Rechercher un produit…"
                                aria-label="Rechercher un produit"
                            />
                        </label>

                        {store.phone && (
                            <a href={telHref(store.phone)} className="sf-call">
                                <FiPhone /> Appeler
                            </a>
                        )}
                        {store.phone && store.hasWhatsapp && (
                            <a href={whatsappHref(store.phone)} target="_blank" rel="noreferrer" className="sf-wa">
                                <FiMessageCircle /> WhatsApp
                            </a>
                        )}
                        <button type="button" onClick={() => setCartOpen(true)} aria-label="Panier" className="sf-cart">
                            <FiShoppingCart />
                            {cartCount > 0 && <span>{cartCount}</span>}
                        </button>
                    </div>

                    <div className="sf-wrap sf-search-mobile-row">
                        <label className="sf-search">
                            <FiSearch />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Rechercher un produit…"
                                aria-label="Rechercher un produit"
                            />
                        </label>
                    </div>
                </header>

                <main className="sf-content">{children}</main>

                <footer className="sf-footer">
                    <div className="sf-wrap sf-footer-grid">
                        <div>
                            <div className="sf-footer-brand">
                                <span className="sf-logo">{logo}</span>
                                <span>
                                    <strong>{store.name}</strong>
                                    <small>{host}</small>
                                </span>
                            </div>
                            {store.description && <p className="sf-footer-desc">{store.description}</p>}
                        </div>
                        <div>
                            <p className="sf-footer-title">Contact</p>
                            {store.phone && <p>Téléphone : {displayPhone(store.phone)}</p>}
                            {store.hasWhatsapp && <p>WhatsApp disponible</p>}
                            <p>Tunisie</p>
                        </div>
                        <div>
                            <p className="sf-footer-title">Informations</p>
                            <p>Livraison partout en Tunisie</p>
                            <p>Paiement à la livraison</p>
                            <p>Commande confirmée par téléphone</p>
                        </div>
                    </div>
                    <div className="sf-footer-bottom">
                        Boutique propulsée par{" "}
                        <a href={marketplaceUrl || "/"}>T-Shop</a>
                    </div>
                </footer>

                {cartOpen && (
                    <div className="sf-drawer-backdrop" onClick={() => setCartOpen(false)}>
                        <aside className="sf-drawer" onClick={(e) => e.stopPropagation()} aria-label="Mon panier">
                            <div className="sf-drawer-head">
                                <h2>Mon panier ({cartCount})</h2>
                                <button type="button" onClick={() => setCartOpen(false)} aria-label="Fermer">
                                    <FiX />
                                </button>
                            </div>

                            {cart.length === 0 ? (
                                <div className="sf-drawer-empty">
                                    <FiShoppingCart />
                                    <p className="sf-strong">Votre panier est vide</p>
                                    <p>Ajoutez des produits pour commander.</p>
                                </div>
                            ) : (
                                <div className="sf-drawer-items">
                                    {cart.map((item) => {
                                        const unit = Number(item.finalPrice || 0);
                                        const lineTotal = item.selectedLot ? unit : unit * item.quantity;
                                        const option = [
                                            ...Object.values(item.selectedOptions || {}),
                                            item.selectedLot ? `Lot de ${item.selectedLot.quantity}` : null,
                                        ].filter(Boolean).join(" · ");
                                        const max = item.trackInventory
                                            ? Number(item.selectedVariant?.inventory ?? item.inventory ?? 0)
                                            : Infinity;
                                        return (
                                            <div key={item.cartItemId} className="sf-line">
                                                <Link href={links.product(item.id)} onClick={() => setCartOpen(false)} className="sf-line-img">
                                                    <img src={item.selectedVariant?.image || item.images?.[0] || "/placeholder.png"} alt="" />
                                                </Link>
                                                <div className="sf-line-body">
                                                    <p className="sf-line-name">{item.name}</p>
                                                    {option && <p className="sf-line-opt">{option}</p>}
                                                    <p className="sf-line-price">{formatPrice(unit)}</p>
                                                    <div className="sf-line-actions">
                                                        {!item.selectedLot && (
                                                            <div className="sf-qty">
                                                                <button type="button" onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)} aria-label="Diminuer">
                                                                    <FiMinus />
                                                                </button>
                                                                <span>{item.quantity}</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                                                                    disabled={item.quantity >= max}
                                                                    aria-label="Augmenter"
                                                                >
                                                                    <FiPlus />
                                                                </button>
                                                            </div>
                                                        )}
                                                        <button type="button" className="sf-remove" onClick={() => removeFromCart(item.cartItemId)}>
                                                            <FiTrash2 /> Retirer
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="sf-line-total">{formatPrice(lineTotal)}</p>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {cart.length > 0 && (
                                <div className="sf-drawer-foot">
                                    <div className="sf-row">
                                        <span>Sous-total</span>
                                        <strong>{formatPrice(cartSubtotal)}</strong>
                                    </div>
                                    <div className="sf-row">
                                        <span>Livraison</span>
                                        <strong>{shippingFee > 0 ? formatPrice(shippingFee) : "Gratuite"}</strong>
                                    </div>
                                    <div className="sf-row sf-row-total">
                                        <span>Total</span>
                                        <strong>{formatPrice(cartTotal)}</strong>
                                    </div>
                                    <button
                                        type="button"
                                        className="sf-btn-primary"
                                        onClick={() => {
                                            setCartOpen(false);
                                            router.push(links.checkout);
                                        }}
                                    >
                                        Passer la commande
                                    </button>
                                </div>
                            )}
                        </aside>
                    </div>
                )}
            </div>
        </StoreUIContext.Provider>
    );
}
