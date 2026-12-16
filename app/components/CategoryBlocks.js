import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import "./CategoryBlocks.css";

// "À chaque envie, son univers": category cards with a 2×2 image mosaic.
export default function CategoryBlocks({ categories = [], title, subtitle }) {
    if (!categories.length) return null;

    return (
        <section id="categories" className="ts-container cb">
            <div className="cb-head">
                <h2>{title}</h2>
                {subtitle && <p>{subtitle}</p>}
            </div>

            <div className="cb-grid">
                {categories.map((c) => (
                    <article key={c.slug} className="cb-card">
                        <h3>{c.title}</h3>
                        <Link href={`/category/${c.slug}`} className="cb-mosaic" tabIndex={-1} aria-hidden="true">
                            {(c.images || []).slice(0, 4).map((src) => (
                                <span key={src} className="cb-tile">
                                    <img src={src} alt="" loading="lazy" />
                                </span>
                            ))}
                        </Link>
                        <Link href={`/category/${c.slug}`} className="cb-link">
                            {c.cta}
                            <FiArrowRight />
                        </Link>
                    </article>
                ))}
            </div>
        </section>
    );
}
