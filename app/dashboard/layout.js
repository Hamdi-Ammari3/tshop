"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { signOut } from "firebase/auth";
import {
    FiLoader, FiGrid, FiBox, FiShoppingBag, FiSettings, FiLogOut,
    FiExternalLink, FiGlobe, FiZap, FiCopy, FiCheck,
} from "react-icons/fi";
import { BsShop } from "react-icons/bs";
import { useAuth } from "../../context/AuthContext";
import { useStore } from "../../context/StoreContext";
import { DashboardProvider, useDashboard } from "../../context/DashboardContext";
import { auth } from "../../lib/firebaseConfig";
import { PageHeaderContext } from "./PageHeader";
import "./dashboard.css";

const NAV_ITEMS = [
    { href: "/dashboard", label: "Vue d'ensemble", icon: FiGrid },
    { href: "/dashboard/products", label: "Produits", icon: FiBox },
    { href: "/dashboard/orders", label: "Commandes", icon: FiShoppingBag },
    // { href: "/dashboard/shipping", label: "Livraison", icon: FiTruck },
    { href: "/dashboard/settings", label: "Paramètres", icon: FiSettings },
];

const isActive = (pathname, href) => (href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href));

export default function DashboardLayout({ children }) {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();

    useEffect(() => {
        if (authLoading) return;
        if (!user) router.replace("/login");
        else if (!user.storeId) router.replace("/onboarding");
    }, [user, authLoading, router]);

    if (authLoading || !user || !user.storeId) {
        return (
            <div className="ds-loading">
                <FiLoader className="ts-spin" size={28} />
            </div>
        );
    }

    return (
        <DashboardProvider>
            <DashboardShell>{children}</DashboardShell>
        </DashboardProvider>
    );
}

function DashboardShell({ children }) {
    const router = useRouter();
    const pathname = usePathname();
    const { store } = useStore();
    const { orders } = useDashboard();

    const [header, setHeaderState] = useState(null);
    const setHeader = useCallback((h) => setHeaderState(h), []);
    const [logoutLoading, setLogoutLoading] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isLocal, setIsLocal] = useState(false);

    useEffect(() => {
        setIsLocal(window.location.hostname === "localhost");
    }, []);

    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "tunishop.com";
    const domain = store ? `${store.slug}.${rootDomain}` : "";
    const storeUrl = store ? (isLocal ? `/store/${store.slug}` : `https://${domain}`) : "#";

    const quotaTotal = Number(store?.ordersQuota ?? 20);
    const quotaLeft = Math.max(0, quotaTotal - (orders?.length || 0));
    const quotaPct = quotaTotal > 0 ? Math.min(100, (quotaLeft / quotaTotal) * 100) : 0;

    const handleLogout = async () => {
        try {
            setLogoutLoading(true);
            await signOut(auth);
            router.replace("/");
        } catch (err) {
            console.error(err);
        } finally {
            setLogoutLoading(false);
        }
    };

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(isLocal ? `${window.location.origin}${storeUrl}` : storeUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {}
    };

    const initial = (store?.name?.[0] || "T").toUpperCase();

    return (
        <PageHeaderContext.Provider value={{ setHeader }}>
            <div className="ds-layout">
                {/* Sidebar (desktop) */}
                <aside className="ds-sidebar">
                    <div className="ds-sidebar-brand">
                        <Link href="/" className="ds-brand">
                            <span className="ds-brand-mark">T</span>
                            <span className="ds-brand-text">-Shop</span>
                            <span className="ds-brand-badge">Vendeur</span>
                        </Link>
                    </div>

                    {store && (
                        <div className="ds-store-card">
                            <span className="ds-store-logo">
                                {store.logo ? <img src={store.logo} alt="" /> : initial}
                            </span>
                            <div className="ds-store-info">
                                <p className="ds-store-name">{store.name}</p>
                                <div className="ds-store-domain">
                                    <a href={storeUrl} target="_blank" rel="noopener noreferrer">
                                        <FiGlobe />
                                        <span>{domain}</span>
                                        <FiExternalLink />
                                    </a>
                                    <button type="button" onClick={copyLink} title="Copier le lien" aria-label="Copier le lien">
                                        {copied ? <FiCheck /> : <FiCopy />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <nav className="ds-nav">
                        {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                            <Link key={href} href={href} className={`ds-nav-link ${isActive(pathname, href) ? "is-active" : ""}`}>
                                <Icon />
                                {label}
                            </Link>
                        ))}
                    </nav>

                    <div className="ds-sidebar-foot">
                        <div className="ds-quota">
                            <div className="ds-quota-head">
                                <FiZap /> Quota commandes
                            </div>
                            <p className="ds-quota-num">
                                {quotaLeft}
                                <span>/{quotaTotal}</span>
                            </p>
                            <div className="ds-quota-track">
                                <div className="ds-quota-fill" style={{ width: `${quotaPct}%` }} />
                            </div>
                            <p className="ds-quota-note">
                                {quotaLeft > 0 ? "commandes gratuites restantes" : "quota épuisé"}
                            </p>
                        </div>

                        <button type="button" className="ds-logout" onClick={handleLogout} disabled={logoutLoading}>
                            <FiLogOut />
                            {logoutLoading ? "Déconnexion..." : "Se déconnecter"}
                        </button>
                    </div>
                </aside>

                {/* Main */}
                <div className="ds-main">
                    <header className="ds-topbar">
                        <div className="ds-topbar-row">
                            <Link href="/" className="ds-topbar-logo" aria-label="T-Shop">
                                <span className="ds-brand-mark ds-brand-mark-sm">T</span>
                            </Link>
                            <div className="ds-topbar-titles">
                                <h1>{header?.title || ""}</h1>
                                {header?.subtitle && <p>{header.subtitle}</p>}
                            </div>
                            {header?.actions}
                            <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="ds-view-store">
                                <BsShop />
                                Voir ma boutique
                                <FiExternalLink />
                            </a>
                        </div>

                        {/* Mobile nav */}
                        <nav className="ds-mobile-nav">
                            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
                                <Link key={href} href={href} className={`ds-mobile-link ${isActive(pathname, href) ? "is-active" : ""}`}>
                                    <Icon />
                                    {label}
                                </Link>
                            ))}
                            <button type="button" className="ds-mobile-link ds-mobile-logout" onClick={handleLogout} disabled={logoutLoading}>
                                <FiLogOut />
                                Déconnexion
                            </button>
                        </nav>
                    </header>

                    <main className="ds-content">{children}</main>
                </div>
            </div>
        </PageHeaderContext.Provider>
    );
}
