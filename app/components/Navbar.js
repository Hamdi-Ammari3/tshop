"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { FiSearch, FiShoppingCart, FiUser, FiLogOut, FiMenu, FiChevronDown } from "react-icons/fi";
import { BsShop } from "react-icons/bs";
import { useAuth } from "../../context/AuthContext";
import { useStore } from "../../context/StoreContext";
import { useMarketplaceCart } from "../../context/MarketplaceCartContext";
import { auth } from "../../lib/firebaseConfig";
import { categories } from "../../data/categories";
import "./navbar.css";

export default function Navbar() {
    const router = useRouter();
    const { user, loading } = useAuth();
    const { store } = useStore();
    const { cartCount } = useMarketplaceCart();

    const [search, setSearch] = useState("");
    const [menuOpen, setMenuOpen] = useState(false);
    const [catsOpen, setCatsOpen] = useState(false);
    const menuRef = useRef(null);
    const catsRef = useRef(null);

    const hasStore = !!user?.storeId;
    const storeName = store?.name || "Ma boutique";
    const userInitial = (user?.name?.charAt(0) || "U").toUpperCase();

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const q = search.trim();
        if (!q) return;
        router.push(`/search?q=${encodeURIComponent(q)}`);
    };

    const handleLogout = async () => {
        setMenuOpen(false);
        await signOut(auth);
    };

    // Close popovers on outside click / Escape
    useEffect(() => {
        const onDown = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
            if (catsRef.current && !catsRef.current.contains(e.target)) setCatsOpen(false);
        };
        const onKey = (e) => {
            if (e.key === "Escape") {
                setMenuOpen(false);
                setCatsOpen(false);
            }
        };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    return (
        <header className="nav">
            <div className="ts-container nav-main">
                {/* Logo */}
                <Link href="/" className="nav-logo" aria-label="T-Shop, accueil">
                    <span className="nav-logo-mark">T</span>
                    <span className="nav-logo-text">-Shop</span>
                </Link>

                {/* Search */}
                <form className="nav-search" onSubmit={handleSearchSubmit} role="search">
                    <input
                        type="search"
                        placeholder="Rechercher un produit, une marque, une catégorie..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Rechercher"
                    />
                    <button type="submit" aria-label="Rechercher">
                        <FiSearch />
                    </button>
                </form>

                {/* Actions */}
                <div className="nav-actions">
                    {!loading && !user && (
                        <>
                            <Link href="/login" className="nav-login">
                                <FiUser />
                                Connexion
                            </Link>
                            <Link href="/login" className="nav-icon nav-login-mobile" aria-label="Connexion">
                                <FiUser />
                            </Link>
                        </>
                    )}

                    {!loading && user && hasStore && (
                        <Link href="/dashboard" className="nav-store-pill" title={storeName}>
                            <span className="nav-store-avatar">
                                {store?.logo ? <img src={store.logo} alt="" /> : <BsShop />}
                            </span>
                            <span className="nav-store-name">{storeName}</span>
                        </Link>
                    )}

                    {!loading && user && !hasStore && (
                        <div className="nav-user" ref={menuRef}>
                            <button
                                type="button"
                                className="nav-avatar"
                                onClick={() => setMenuOpen((o) => !o)}
                                aria-expanded={menuOpen}
                                aria-label="Menu utilisateur"
                            >
                                {userInitial}
                            </button>
                            {menuOpen && (
                                <div className="nav-menu" role="menu">
                                    <div className="nav-menu-head">
                                        <p className="nav-menu-name">{user.name || "Utilisateur"}</p>
                                        {user.phone && <p className="nav-menu-phone">{user.phone}</p>}
                                    </div>
                                    <Link href="/onboarding" className="nav-menu-item" onClick={() => setMenuOpen(false)}>
                                        <BsShop />
                                        Créer ma boutique
                                    </Link>
                                    <button type="button" className="nav-menu-item nav-menu-logout" onClick={handleLogout}>
                                        <FiLogOut />
                                        Déconnexion
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    <Link href="/cart" className="nav-icon" aria-label="Panier">
                        <FiShoppingCart />
                        {cartCount > 0 && <span className="nav-count">{cartCount > 99 ? "99+" : cartCount}</span>}
                    </Link>
                </div>
            </div>

            {/* Sub-nav */}
            <div className="nav-sub">
                <div className="ts-container nav-sub-inner">
                    <div className="nav-cats" ref={catsRef}>
                        <button
                            type="button"
                            className="nav-cats-btn"
                            onClick={() => setCatsOpen((o) => !o)}
                            aria-expanded={catsOpen}
                        >
                            <FiMenu />
                            Toutes les catégories
                            <FiChevronDown className="nav-cats-chevron" />
                        </button>
                    </div>
                    <Link href="/#offres">Offres du jour</Link>
                    <Link href="/#nouveautes">Nouveautés</Link>
                    <Link href="/#populaires">Meilleures ventes</Link>
                    <Link href="/onboarding">Vendre sur T-Shop</Link>
                </div>
            </div>

            {catsOpen && (
                <div className="nav-cats-panel">
                    <div className="ts-container nav-cats-grid">
                        {categories.map((c) => (
                            <Link key={c.slug} href={`/category/${c.slug}`} onClick={() => setCatsOpen(false)}>
                                {c.label}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </header>
    );
}
