"use client";

import { useRef } from "react";
import Link from "next/link";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import ProductCard from "./ProductCard";
import "./ProductRail.css";

// Horizontally scrollable product row (homepage sections).
export default function ProductRail({ id, title, subtitle, products, moreHref, loading }) {
    const rail = useRef(null);

    const scroll = (dir) => {
        const el = rail.current;
        if (!el) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
    };

    if (!loading && !products?.length) return null;

    return (
        <section id={id} className="ts-container rail">
            <div className="rail-head">
                <div className="rail-titles">
                    <h2 className="rail-title">{title}</h2>
                    {subtitle && <p className="rail-sub">{subtitle}</p>}
                </div>
                <div className="rail-actions">
                    {moreHref && (
                        <Link href={moreHref} className="ts-btn ts-btn-link rail-more">
                            Voir plus <FiArrowRight />
                        </Link>
                    )}
                    <button type="button" className="ts-btn ts-btn-outline ts-btn-icon rail-nav" onClick={() => scroll(-1)} aria-label={`Précédent : ${title}`}>
                        <FiChevronLeft />
                    </button>
                    <button type="button" className="ts-btn ts-btn-outline ts-btn-icon rail-nav" onClick={() => scroll(1)} aria-label={`Suivant : ${title}`}>
                        <FiChevronRight />
                    </button>
                </div>
            </div>

            <div ref={rail} className="rail-track">
                {loading
                    ? Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="rail-item">
                            <div className="rail-skeleton" />
                        </div>
                    ))
                    : products.map((p) => (
                        <div key={p.id} className="rail-item">
                            <ProductCard product={p} />
                        </div>
                    ))}
            </div>
        </section>
    );
}
