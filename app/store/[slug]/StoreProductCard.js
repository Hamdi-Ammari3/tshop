"use client";

import { useState } from "react";
import Link from "next/link";
import { FiShoppingCart, FiCheck } from "react-icons/fi";
import { usePublicStore } from "../../../context/PublicStoreContext";
import { useStoreUI } from "./StoreNav";
import { formatPrice, discountPercent, isOutOfStock, needsOptions, productImage } from "../../../lib/productDisplay";

export default function StoreProductCard({ product, href }) {
    const { addToCart } = usePublicStore();
    const { openCart } = useStoreUI();
    const [added, setAdded] = useState(false);
    const out = isOutOfStock(product);
    const discount = discountPercent(product);
    const pickFirst = needsOptions(product);

    const quickAdd = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (out) return;
        addToCart(
            {
                ...product,
                cartItemId: `${product.id}--no-lot`,
                selectedVariant: null,
                selectedOptions: {},
                selectedLot: null,
                finalPrice: Number(product.price),
            },
            1
        );
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
        openCart();
    };

    return (
        <article className="sf-card">
            <Link href={href} className="sf-card-media">
                <img src={productImage(product)} alt={product.name} loading="lazy" />
                {out && <span className="sf-card-out">Rupture</span>}
                {!out && discount > 0 && <span className="sf-card-discount">-{discount}%</span>}
            </Link>
            <div className="sf-card-body">
                <Link href={href} className="sf-card-name">{product.name}</Link>
                {product.category && <p className="sf-card-cat">{product.category}</p>}
                <div className="sf-card-foot">
                    <div>
                        <div className="sf-card-price">{formatPrice(product.price)}</div>
                        {discount > 0 ? (
                            <div className="sf-card-sub sf-card-old">{formatPrice(product.oldPrice)}</div>
                        ) : (
                            <div className="sf-card-sub">
                                {out ? "Indisponible" : product.trackInventory ? `${product.inventory} en stock` : "Disponible"}
                            </div>
                        )}
                    </div>
                    {pickFirst ? (
                        <Link href={href} className="sf-card-btn" aria-label="Choisir les options">
                            <FiShoppingCart />
                        </Link>
                    ) : (
                        <button type="button" className={`sf-card-btn ${added ? "is-added" : ""}`} onClick={quickAdd} disabled={out} aria-label="Ajouter au panier">
                            {added ? <FiCheck /> : <FiShoppingCart />}
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}
