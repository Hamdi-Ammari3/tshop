import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { BsShop } from "react-icons/bs";
import "./SellerCTA.css";

export default function SellerCTA() {
    return (
        <section id="vendeurs" className="scta">
            <div className="ts-container scta-inner">
                <div className="scta-icon">
                    <BsShop />
                </div>
                <div className="scta-text">
                    <h2>Votre boutique a sa place sur T-Shop</h2>
                    <p>Présentez vos produits et développez votre activité en Tunisie.</p>
                </div>
                <Link href="/onboarding" className="ts-btn ts-btn-primary scta-btn">
                    Créer ma boutique <FiArrowRight />
                </Link>
            </div>
        </section>
    );
}
