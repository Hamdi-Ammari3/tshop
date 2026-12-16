// Tunisian phone helpers. Stored numbers come as "22123456" or "+21622123456".

export function localDigits(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    return digits.startsWith("216") && digits.length === 11 ? digits.slice(3) : digits;
}

export function displayPhone(phone) {
    const d = localDigits(phone);
    if (d.length !== 8) return phone || "";
    return `+216 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
}

export function telHref(phone) {
    const d = localDigits(phone);
    return d.length === 8 ? `tel:+216${d}` : `tel:${phone}`;
}

export function whatsappHref(phone, text) {
    const d = localDigits(phone);
    const base = `https://wa.me/${d.length === 8 ? `216${d}` : d}`;
    return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
