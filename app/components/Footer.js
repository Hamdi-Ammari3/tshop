import Link from "next/link";
import "./footer.css";

const COLUMNS = [
    {
        title: "Acheter",
        links: [
            ["Toutes les catégories", "/#categories"],
            ["Offres du jour", "/#offres"],
            ["Nouveautés", "/#nouveautes"],
            ["Meilleures ventes", "/#populaires"],
        ],
    },
    {
        title: "Vendre",
        links: [
            ["Créer une boutique", "/onboarding"],
            ["Espace vendeurs", "/dashboard"],
            ["Se connecter", "/login"],
        ],
    },
    {
        title: "Aide",
        links: [
            ["Livraison partout en Tunisie", null],
            ["Paiement à la livraison", null],
            ["Mon panier", "/cart"],
        ],
    },
];

export default function Footer() {
    return (
        <footer className="ft">
            <div className="ts-container ft-inner">
                <div className="ft-grid">
                    <div>
                        <Link href="/" className="ft-brand">
                            <span className="ft-brand-mark">T</span>
                            <span className="ft-brand-text">-Shop</span>
                        </Link>
                        <p className="ft-about">
                            La marketplace tunisienne qui connecte acheteurs et vendeurs partout dans le pays.
                        </p>
                    </div>

                    {COLUMNS.map((col) => (
                        <div key={col.title}>
                            <h4 className="ft-title">{col.title}</h4>
                            <ul className="ft-links">
                                {col.links.map(([label, href]) => (
                                    <li key={label}>
                                        {href ? <Link href={href}>{label}</Link> : <span>{label}</span>}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="ft-bottom">
                    © {new Date().getFullYear()} T-Shop. Tous droits réservés — Tunis, Tunisie.
                </div>
            </div>
        </footer>
    );
}
