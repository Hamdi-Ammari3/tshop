"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiShoppingCart, FiCheck, FiStar } from "react-icons/fi";
import { useMarketplaceCart } from "../../context/MarketplaceCartContext";
import {
    formatPrice, formatCount, discountPercent, productBadge,
    isOutOfStock, needsOptions, productImage,
} from "../../lib/productDisplay";
import "./ProductCard.css";

export default function ProductCard({ product }) {
    const router = useRouter();
    const { addToCart } = useMarketplaceCart();
    const [added, setAdded] = useState(false);

    const href = `/product/${product.id}`;
    const discount = discountPercent(product);
    const badge = productBadge(product);
    const sold = Number(product.stats?.ordersCount || 0);
    const ratingCount = Number(product.rating?.count || 0);
    const ratingAvg = Number(product.rating?.average || 0);
    const outOfStock = isOutOfStock(product);
    const storeSlug = product.storeSlug || product.storeId;

    const handleCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (outOfStock) return;
        // Variants or lots must be chosen on the product page first.
        if (needsOptions(product)) {
            router.push(href);
            return;
        }
        addToCart(
            {
                ...product,
                cartItemId: `${product.id}--no-lot`,
                selectedVariant: undefined,
                selectedOptions: {},
                selectedLot: null,
                finalPrice: Number(product.price),
            },
            1
        );
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
    };

    return (
        <article className="pc">
            <Link href={href} className="pc-media">
                <img src={productImage(product)} alt={product.name} loading="lazy" />
                {badge && <span className="pc-badge">{badge}</span>}
                {discount > 0 && <span className="pc-discount">-{discount}%</span>}
                {outOfStock && <span className="pc-soldout">Épuisé</span>}
            </Link>

            <div className="pc-body">
                <Link href={href} className="pc-name">
                    {product.name}
                </Link>

                {ratingCount > 0 && (
                    <div className="pc-rating">
                        <span className="pc-rating-pill">
                            {ratingAvg.toFixed(1)}
                            <FiStar />
                        </span>
                        <span className="pc-muted">({formatCount(ratingCount)})</span>
                    </div>
                )}

                {sold > 0 && <p className="pc-sold">{formatCount(sold)}+ achetés</p>}

                <div className="pc-footer">
                    <div className="pc-prices">
                        <div className="pc-price">{formatPrice(product.price)}</div>
                        {discount > 0 && <div className="pc-old">{formatPrice(product.oldPrice)}</div>}
                    </div>
                    <button
                        type="button"
                        className={`pc-cart${added ? " is-added" : ""}`}
                        onClick={handleCart}
                        disabled={outOfStock}
                        aria-label={needsOptions(product) ? "Choisir les options" : "Ajouter au panier"}
                        title={needsOptions(product) ? "Choisir les options" : "Ajouter au panier"}
                    >
                        {added ? <FiCheck /> : <FiShoppingCart />}
                    </button>
                </div>

                {product.storeName && (
                    <p className="pc-seller">
                        Vendu par{" "}
                        {storeSlug ? (
                            <Link href={`/profile/${storeSlug}`} onClick={(e) => e.stopPropagation()}>
                                {product.storeName}
                            </Link>
                        ) : (
                            <strong>{product.storeName}</strong>
                        )}
                    </p>
                )}
            </div>
        </article>
    );
}
