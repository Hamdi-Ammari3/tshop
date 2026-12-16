// Small display helpers shared by product cards, product pages and store pages.

export function formatPrice(value) {
    const n = Number(value || 0);
    return `${n.toFixed(3)} DT`;
}

export function formatCount(n) {
    const v = Number(n || 0);
    if (v >= 1000) return `${(v / 1000).toFixed(1).replace(/\.0$/, "")}k`;
    return `${v}`;
}

export function discountPercent(product) {
    const price = Number(product?.price || 0);
    const oldPrice = Number(product?.oldPrice || 0);
    if (!product?.hasDiscount || !oldPrice || oldPrice <= price) return 0;
    return Math.round(((oldPrice - price) / oldPrice) * 100);
}

function createdAtMs(product) {
    const c = product?.createdAt;
    if (!c) return 0;
    if (typeof c.toMillis === "function") return c.toMillis();
    if (typeof c.toDate === "function") return c.toDate().getTime();
    if (typeof c.seconds === "number") return c.seconds * 1000;
    return new Date(c).getTime() || 0;
}

// "Meilleure vente" for products with real sales, "Nouveau" for recent ones.
export function productBadge(product) {
    const sold = Number(product?.stats?.ordersCount || 0);
    if (sold >= 10) return "Meilleure vente";
    const ageDays = (Date.now() - createdAtMs(product)) / 864e5;
    if (createdAtMs(product) && ageDays <= 14) return "Nouveau";
    return null;
}

export function isOutOfStock(product) {
    return !!product?.trackInventory && Number(product?.inventory || 0) <= 0;
}

// A product can go straight into the cart from a card only when the
// customer has nothing to choose (no variants, no lots).
export function needsOptions(product) {
    return !!(product?.hasVariants && product?.options?.length) || !!product?.lotRules?.enabled;
}

export function productImage(product) {
    return product?.thumbnail || product?.images?.[0] || "/placeholder.png";
}
