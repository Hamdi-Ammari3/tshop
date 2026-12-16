"use client";

import { useMemo, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getProduct, getCategoryProducts } from "../../../lib/products";
import ProductCard from "../../components/ProductCard";
import { categories } from "../../../data/categories";
import { formatPrice, productBadge } from "../../../lib/productDisplay";
import { BsShop } from "react-icons/bs";
import { useMarketplaceCart } from "../../../context/MarketplaceCartContext";
import {
  FiMinus,
  FiPlus,
  FiArrowLeft,
  FiShoppingCart,
  FiChevronLeft,
  FiChevronRight,
  FiShield,
  FiTruck,
  FiLoader,
  FiStar,
  FiZap,
  FiShoppingBag,
  FiRotateCcw,
  FiHeart,
  FiShare2,
  FiAlertCircle,
  FiCheckCircle,
} from "react-icons/fi";
import "./product.css";

export default function ProductPage() {
  const router = useRouter();
  const { id } = useParams();

  const { addToCart } = useMarketplaceCart();

  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [ordering, setOrdering] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [selectedLot, setSelectedLot] = useState(null);
  const [manualImage, setManualImage] = useState(true);
  const [loading, setLoading] = useState(true);
  const [variantError, setVariantError] = useState("");
  const [shared, setShared] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getProduct(id);

        setProduct(data);

        setSelectedOptions({});
        setSelectedLot(null);
        setQuantity(1);
        setSelectedIndex(0);
        setManualImage(true);
        setVariantError("");

        if (data?.category_slug) {
          const result = await getCategoryProducts(data.category_slug, 7);

          const filtered = result.products.filter((item) => item.id !== data.id && item.active !== false).slice(0, 6);

          setSimilarProducts(filtered);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      load();
    }
  }, [id]);

  const norm = (v) => String(v ?? "").trim().toLowerCase();

  function isValueAvailable(optionName, value, selections) {
    return !!product?.variants?.find((variant) => {
      if (!variant?.options || variant.inventory <= 0) return false;

      return variant.options.every((variantOption) => {
        const productOption = findProductOption(variantOption.name);
        if (!productOption) return false;

        // This is the group we're currently testing a candidate value for.
        if (norm(productOption.name) === norm(optionName)) {
          return norm(variantOption.value) === norm(value);
        }

        // Any other group: if the user hasn't picked a value for it yet,
        // don't let it block this candidate — treat as wildcard.
        const alreadySelected = selections[productOption.name];
        if (alreadySelected === undefined || alreadySelected === null || alreadySelected === "") {
          return true;
        }
        return norm(alreadySelected) === norm(variantOption.value);
      });
    });
  }

  function findProductOption(variantOptionName) {
    return product?.options?.find((po) => norm(po.name) === norm(variantOptionName));
  }

  function variantMatches(variant, selections) {
    if (!variant?.options) return false; // guards against empty placeholder entries
    return variant.options.every((variantOption) => {
      const productOption = findProductOption(variantOption.name);
      if (!productOption) return false;
      return norm(selections[productOption.name]) === norm(variantOption.value);
    });
  }

  const currentImage = product?.images?.[selectedIndex] || "/placeholder.png";

  const selectedVariant = product?.variants?.find((variant) =>
    variantMatches(variant, selectedOptions)
  );

  const variantSelectionRequired = !!(product?.hasVariants && product?.options?.length > 0);

  const variantSelectionComplete = !variantSelectionRequired || !!selectedVariant;

  const activeImage = manualImage ? currentImage : selectedVariant?.image || currentImage;

  /* ACTIVE PRICE */
  const activePrice = selectedVariant?.price ?? product?.price;

  /* ACTIVE OLD PRICE */
  const activeOldPrice = selectedVariant?.oldPrice ?? product?.oldPrice;

  /* ACTIVE INVENTORY */
  const activeInventory = selectedVariant?.inventory ?? product?.inventory;

  /* MAX QUANTITY */
  const maxQuantity = product?.trackInventory ? Number(activeInventory || 0) : Infinity;

  /* Lots can't be picked until a required variant has actually been
     selected — a lot's discount is tied to a specific stock number, and
     before a variant is chosen there's no reliable per-variant stock to
     validate it against. */
  const lotsLocked = variantSelectionRequired && !variantSelectionComplete;

  /* TOTAL */
  const totalPrice = useMemo(() => {
    if (!product) return 0;

    // LOT PRICE
    if (selectedLot !== null && product.lotRules?.lots?.[selectedLot]) {
      return Number(product.lotRules.lots[selectedLot].price || 0);
    }

    return Number(activePrice) * quantity;
  }, [product, quantity, activePrice, selectedLot]);

  const discountPercent =
    product?.hasDiscount && product?.oldPrice && product?.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;

  //Quantity check
  const applyQuantity = (newQty) => {
    setQuantity(newQty);

    const lots = product?.lotRules?.enabled ? product?.lotRules?.lots || [] : [];
    const matchingLotIndex = lots.findIndex((lot) => Number(lot.quantity) === newQty);

    // Never auto-apply a lot while a required variant hasn't been chosen
    // yet — same guard as the lot buttons themselves.
    setSelectedLot(matchingLotIndex !== -1 && !lotsLocked ? matchingLotIndex : null);
  }

  // INCREASE QUANTITY
  const increaseQty = () => {
    if (product.trackInventory && quantity >= maxQuantity) {
      return;
    }
    applyQuantity(quantity + 1);
  };

  // DECREASE QUANTITY
  const decreaseQty = () => {
    if (quantity <= 1) return;
    applyQuantity(quantity - 1);
  };

  useEffect(() => {
    if (product?.trackInventory && quantity > maxQuantity) {
      setQuantity(maxQuantity > 0 ? maxQuantity : 1);
    }
  }, [quantity, maxQuantity, product?.trackInventory]);

  /* Re-validate the selected lot every time the active variant (and thus
     its available stock) changes. A lot chosen against one variant's
     stock — or before any variant was chosen at all — must never keep
     applying its discounted price once the real, current stock can't
     actually cover that lot's quantity. This is what closes both:
     (1) picking a lot before selecting a variant that turns out to have
         less stock than the lot requires, and
     (2) switching from a variant with enough stock to one that doesn't,
         while a lot is still active. */
  useEffect(() => {
    if (selectedLot === null) return;

    const lot = product?.lotRules?.lots?.[selectedLot];
    if (!lot) return;

    const stillValid =
      !lotsLocked &&
      (!product?.trackInventory || Number(lot.quantity) <= Number(activeInventory || 0));

    if (!stillValid) {
      setSelectedLot(null);
      setQuantity((q) => {
        if (!product?.trackInventory) return q;
        const clampMax = Number(activeInventory || 0);
        return Math.min(q, clampMax > 0 ? clampMax : 1);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVariant, activeInventory, lotsLocked]);

  // NEXT IMAGE — browsing the gallery always shows product images,
  // regardless of any variant currently selected.
  const nextImage = () => {
    if (!product?.images?.length) return;

    setManualImage(true);

    setSelectedIndex((prev) => (prev === product.images.length - 1 ? 0 : prev + 1));
  };

  // PREV IMAGE
  const prevImage = () => {
    if (!product?.images?.length) return;

    setManualImage(true);

    setSelectedIndex((prev) => (prev === 0 ? product.images.length - 1 : prev - 1));
  };

  // ADD TO CART
  const handleAddToCart = () => {
    if (!variantSelectionComplete) {
      setVariantError("Veuillez sélectionner toutes les options avant de continuer.");
      return;
    }
    setVariantError("");

    const variantKey = selectedVariant?.variantKey || "";

    const lotKey = selectedLot !== null ? `lot-${selectedLot}` : "no-lot";

    const cartItemId = `${product.id}-${variantKey}-${lotKey}`;

    addToCart(
      {
        ...product,

        cartItemId,

        selectedVariant,

        selectedOptions,

        selectedLot: selectedLot !== null ? product.lotRules.lots[selectedLot] : null,

        finalPrice: selectedLot !== null ? product.lotRules.lots[selectedLot]?.price || 0 : activePrice,
      },
      quantity
    );
  };

  // BUY NOW
  const handleBuyNow = async () => {
    if (!variantSelectionComplete) {
      setVariantError("Veuillez sélectionner toutes les options avant de continuer.");
      return;
    }
    setVariantError("");

    try {
      setOrdering(true);

      const variantKey = selectedVariant?.variantKey || "";

      const lotKey = selectedLot !== null ? `lot-${selectedLot}` : "no-lot";

      const cartItemId = `${product.id}-${variantKey}-${lotKey}`;

      addToCart(
        {
          ...product,

          cartItemId,

          selectedVariant,

          selectedOptions,

          selectedLot: selectedLot !== null ? product.lotRules.lots[selectedLot] : null,

          finalPrice: selectedLot !== null ? product.lotRules.lots[selectedLot]?.price || 0 : activePrice,
        },
        quantity
      );

      router.push("/checkout");
    } finally {
      setOrdering(false);
    }
  };

  const description = product?.description || "Aucune description disponible pour ce produit.";

  if (loading) {
    return (
      <div className="loading-page">
        <FiLoader className="spin-icon" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pd-notfound">
        <h1>Produit introuvable</h1>
        <p>Ce produit n'existe pas ou n'est plus disponible.</p>
        <Link href="/" className="ts-btn ts-btn-primary">Retour à l'accueil</Link>
      </div>
    );
  }

  const isOutOfStock = product.trackInventory && activeInventory <= 0;
  const category = categories.find((c) => c.slug === product.category_slug);
  const categoryLabel = category?.label || product.category;
  const shownOld = Number(activeOldPrice || 0);
  const shownDiscount = shownOld > Number(activePrice) ? Math.round(((shownOld - activePrice) / shownOld) * 100) : 0;
  const badge = productBadge(product);
  const sold = Number(product.stats?.ordersCount || 0);
  const ratingCount = Number(product.rating?.count || 0);
  const shippingFee = Number(product.shipping_fee ?? 0);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setShared(true);
        setTimeout(() => setShared(false), 1800);
      }
    } catch {}
  };

  return (
    <div className="pd">
      {/* Breadcrumb */}
      <div className="pd-crumbs-bar">
        <nav className="ts-container pd-crumbs" aria-label="Fil d'Ariane">
          <Link href="/">Accueil</Link>
          {categoryLabel && (
            <>
              <FiChevronRight />
              <Link href={`/category/${product.category_slug}`}>{categoryLabel}</Link>
            </>
          )}
          <FiChevronRight />
          <span className="pd-crumb-current">{product.name}</span>
        </nav>
      </div>

      <main className="ts-container pd-main">
        <div className="pd-grid">
          {/* Gallery */}
          <section className="pd-gallery">
            <div className="pd-panel pd-gallery-card">
              <div className="pd-media">
                <img src={activeImage} alt={product.name} />
                {badge && <span className="pd-badge">{badge}</span>}
                {shownDiscount > 0 && <span className="pd-discount">-{shownDiscount}%</span>}
                {!manualImage && selectedVariant?.image && (
                  <span className="pd-variant-tag">{Object.values(selectedOptions).join(" / ")}</span>
                )}
                {product.images?.length > 1 && (
                  <>
                    <button className="pd-arrow is-prev" onClick={prevImage} aria-label="Image précédente">
                      <FiChevronLeft />
                    </button>
                    <button className="pd-arrow is-next" onClick={nextImage} aria-label="Image suivante">
                      <FiChevronRight />
                    </button>
                  </>
                )}
              </div>
              {product.images?.length > 1 && (
                <div className="pd-thumbs">
                  {product.images.map((img, index) => (
                    <button
                      key={index}
                      className={`pd-thumb ${manualImage && selectedIndex === index ? "is-active" : ""}`}
                      onClick={() => {
                        setManualImage(true);
                        setSelectedIndex(index);
                      }}
                      aria-label={`Vue ${index + 1}`}
                    >
                      <img src={img} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Details */}
          <section className="pd-details">
            <div className="pd-panel pd-details-card">
              <h1 className="pd-title">{product.name}</h1>

              {(ratingCount > 0 || sold > 0) && (
                <div className="pd-rating">
                  {ratingCount > 0 && (
                    <span className="pd-rating-pill">
                      {Number(product.rating.average).toFixed(1)}
                      <FiStar />
                    </span>
                  )}
                  <span className="pd-muted">
                    {ratingCount > 0 ? `${ratingCount} avis` : ""}
                    {ratingCount > 0 && sold > 0 ? " · " : ""}
                    {sold > 0 ? `${sold}+ achetés` : ""}
                  </span>
                </div>
              )}

              <div className="pd-section">
                <div className="pd-price-row">
                  <span className="pd-price">{formatPrice(activePrice)}</span>
                  {shownDiscount > 0 && <span className="pd-old">{formatPrice(shownOld)}</span>}
                  {shownDiscount > 0 && <span className="pd-chip-red">-{shownDiscount}%</span>}
                </div>
                <p className="pd-note">Paiement à la livraison</p>
              </div>

              <div className="pd-section">
                <h2 className="pd-h">Description</h2>
                <p className="pd-desc">{description}</p>
              </div>

              {product.hasVariants && product.options?.length > 0 && (
                <div className="pd-section">
                  {product.options.map((option, index) => {
                    const boxStyle = option.values.every((v) => String(v).length <= 4);
                    return (
                      <div key={index} className="pd-option">
                        <h3 className="pd-h">
                          {option.name} :{" "}
                          <span className={selectedOptions[option.name] ? "pd-option-value" : "pd-option-hint"}>
                            {selectedOptions[option.name] || "Non sélectionné"}
                          </span>
                        </h3>
                        <div className="pd-values">
                          {option.values.map((value, i) => {
                            const isOut = !isValueAvailable(option.name, value, selectedOptions);
                            const isActive = selectedOptions[option.name] === value;
                            return (
                              <button
                                key={i}
                                type="button"
                                disabled={isOut}
                                className={`pd-value ${boxStyle ? "is-box" : ""} ${isActive ? "is-active" : ""}`}
                                onClick={() => {
                                  setVariantError("");
                                  setManualImage(false);
                                  setSelectedOptions((prev) => ({ ...prev, [option.name]: value }));
                                }}
                              >
                                {value}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  {variantError && (
                    <p className="pd-error">
                      <FiAlertCircle />
                      {variantError}
                    </p>
                  )}
                </div>
              )}

              {product.lotRules?.enabled && product.lotRules?.lots?.length > 0 && (
                <div className="pd-section">
                  <h3 className="pd-h">Achat en lot</h3>
                  <p className="pd-muted pd-small">
                    {lotsLocked ? "Sélectionnez une option ci-dessus pour voir les lots disponibles." : "Économisez en commandant plusieurs pièces."}
                  </p>
                  <div className="pd-lots">
                    {product.lotRules.lots.map((lot, index) => {
                      const selected = selectedLot === index;
                      const isDisabled = lotsLocked || (product.trackInventory && lot.quantity > activeInventory);
                      return (
                        <button
                          key={index}
                          type="button"
                          disabled={isDisabled}
                          className={`pd-lot ${selected ? "is-active" : ""}`}
                          onClick={() => {
                            setSelectedLot(index);
                            setQuantity(lot.quantity);
                          }}
                        >
                          <span className="pd-lot-qty">Lot de {lot.quantity}</span>
                          <span className="pd-lot-unit">{formatPrice(lot.price / lot.quantity)} / unité</span>
                          <span className="pd-lot-price">{formatPrice(lot.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Buy box */}
          <aside className="pd-aside">
            <div className="pd-aside-inner">
              <div className="pd-panel pd-buy">
                <div className="pd-buy-price">{formatPrice(activePrice)}</div>

                <div className="pd-stock">
                  {!variantSelectionComplete ? (
                    <span className="pd-muted">Sélectionnez une option pour voir la disponibilité</span>
                  ) : isOutOfStock ? (
                    <>
                      <span className="pd-dot is-out" />
                      <strong>Rupture de stock</strong>
                    </>
                  ) : (
                    <>
                      <span className={`pd-dot ${product.trackInventory && activeInventory <= 5 ? "is-low" : ""}`} />
                      <strong>
                        {product.trackInventory && activeInventory <= 5 ? "Bientôt épuisé" : product.trackInventory ? "En stock" : "Disponible"}
                      </strong>
                      {product.trackInventory && <span className="pd-muted">({activeInventory} disponibles)</span>}
                    </>
                  )}
                </div>

                <div className="pd-qty">
                  <label>Quantité</label>
                  <div className="pd-qty-box">
                    <button onClick={decreaseQty} disabled={quantity <= 1} aria-label="Diminuer">
                      <FiMinus />
                    </button>
                    <span>{quantity}</span>
                    <button onClick={increaseQty} disabled={product.trackInventory && quantity >= maxQuantity} aria-label="Augmenter">
                      <FiPlus />
                    </button>
                  </div>
                </div>

                <div className="pd-total">
                  <span>Total</span>
                  <strong>{formatPrice(totalPrice)}</strong>
                </div>

                <div className="pd-actions">
                  <button className="pd-btn pd-btn-primary" disabled={isOutOfStock || !variantSelectionComplete} onClick={handleAddToCart}>
                    <FiShoppingCart />
                    Ajouter au panier
                  </button>
                  <button className="pd-btn pd-btn-dark" disabled={ordering || isOutOfStock || !variantSelectionComplete} onClick={handleBuyNow}>
                    <FiZap />
                    {ordering ? "Chargement..." : "Acheter maintenant"}
                  </button>
                  {!variantSelectionComplete && (
                    <p className="pd-required">
                      <FiAlertCircle />
                      Choisissez {product.options.map((o) => o.name).join(", ")} pour continuer
                    </p>
                  )}
                  <button className="pd-btn pd-btn-outline" onClick={handleShare}>
                    <FiShare2 />
                    {shared ? "Lien copié" : "Partager"}
                  </button>
                </div>

                <ul className="pd-trust">
                  <li><FiTruck />Livraison dans toute la Tunisie</li>
                  <li><FiShield />Paiement à la livraison</li>
                  <li><FiCheckCircle />Commande confirmée par le vendeur</li>
                </ul>
              </div>

              {product.storeName && (
                <Link href={`/profile/${product.storeSlug || product.storeId}`} className="pd-panel pd-store">
                  <div className="pd-store-top">
                    <div className="pd-store-logo">
                      {product.storeLogo ? <img src={product.storeLogo} alt="" /> : <BsShop />}
                    </div>
                    <div className="pd-store-info">
                      <p className="pd-muted pd-small">Vendu par</p>
                      <p className="pd-store-name">{product.storeName}</p>
                    </div>
                    <FiChevronRight className="pd-store-chevron" />
                  </div>
                  <div className="pd-store-stats">
                    <div>
                      <p>Livraison</p>
                      <strong>{shippingFee > 0 ? `${shippingFee} DT` : "Gratuite"}</strong>
                    </div>
                    <div>
                      <p>Paiement</p>
                      <strong>À la livraison</strong>
                    </div>
                    <div>
                      <p>Boutique</p>
                      <strong className="pd-link">Visiter</strong>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          </aside>
        </div>

        {similarProducts?.length > 0 && (
          <section className="pd-similar">
            <div className="pd-similar-head">
              <h2>Produits similaires</h2>
              <Link href={`/category/${product.category_slug}`}>Voir tout →</Link>
            </div>
            <div className="pd-similar-grid">
              {similarProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
