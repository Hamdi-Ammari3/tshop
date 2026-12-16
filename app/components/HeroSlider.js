"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import "./HeroSlider.css";

const SLIDES = [
    {
        image: "/hero/hero-1.jpg",
        eyebrow: "Nouveautés en Tunisie",
        title: "T-Shop, votre shopping en Tunisie",
        description:
            "Des milliers de produits sélectionnés par nos vendeurs partout en Tunisie. Mode, tech, maison — le meilleur au meilleur prix.",
        cta: "Découvrir maintenant",
        href: "/#populaires",
        align: "left",
    },
    {
        image: "/hero/hero-2.jpg",
        eyebrow: "Espace Vendeurs",
        title: "Lancez votre boutique en ligne en quelques minutes",
        description: "Rejoignez T-Shop et touchez des milliers d'acheteurs partout en Tunisie dès aujourd'hui.",
        cta: "Devenir vendeur",
        href: "/onboarding",
        align: "right",
    },
    {
        image: "/hero/hero-3.jpg",
        eyebrow: "Bonnes affaires",
        title: "Des prix réduits sur vos produits préférés",
        description: "Beauté, électronique, sport... profitez des promotions de nos vendeurs sur toute la plateforme.",
        cta: "Voir les offres",
        href: "/#offres",
        align: "left",
    },
];

export default function HeroSlider() {
    const [index, setIndex] = useState(0);
    const touchStart = useRef(null);
    const touchDelta = useRef(0);

    useEffect(() => {
        const t = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 6000);
        return () => clearInterval(t);
    }, [index]);

    const go = (n) => setIndex((n + SLIDES.length) % SLIDES.length);

    const onTouchStart = (e) => {
        touchStart.current = e.touches[0].clientX;
        touchDelta.current = 0;
    };
    const onTouchMove = (e) => {
        if (touchStart.current !== null) touchDelta.current = e.touches[0].clientX - touchStart.current;
    };
    const onTouchEnd = () => {
        if (touchDelta.current > 50) go(index - 1);
        else if (touchDelta.current < -50) go(index + 1);
        touchStart.current = null;
    };

    return (
        <section className="ts-container hero">
            <div
                className="hero-frame"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
            >
                <div className="hero-track" style={{ transform: `translateX(-${index * 100}%)` }}>
                    {SLIDES.map((s, i) => (
                        <div key={s.image} className="hero-slide" aria-hidden={i !== index}>
                            <img
                                src={s.image}
                                alt=""
                                width={1600}
                                height={640}
                                loading={i === 0 ? "eager" : "lazy"}
                                className="hero-img"
                            />
                            <div className={`hero-shade ${s.align === "right" ? "is-right" : ""}`} />
                            <div className={`hero-content ${s.align === "right" ? "is-right" : ""}`}>
                                <div className="hero-text">
                                    <span className="hero-eyebrow">{s.eyebrow}</span>
                                    <h2 className="hero-title">{s.title}</h2>
                                    <p className="hero-desc">{s.description}</p>
                                    <Link href={s.href} className="ts-btn ts-btn-primary hero-cta" tabIndex={i === index ? 0 : -1}>
                                        {s.cta}
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <button type="button" className="hero-arrow is-prev" aria-label="Précédent" onClick={() => go(index - 1)}>
                    <FiChevronLeft />
                </button>
                <button type="button" className="hero-arrow is-next" aria-label="Suivant" onClick={() => go(index + 1)}>
                    <FiChevronRight />
                </button>

                <div className="hero-dots">
                    {SLIDES.map((_, i) => (
                        <button
                            key={i}
                            type="button"
                            aria-label={`Diapositive ${i + 1}`}
                            className={`hero-dot ${i === index ? "is-active" : ""}`}
                            onClick={() => go(i)}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
