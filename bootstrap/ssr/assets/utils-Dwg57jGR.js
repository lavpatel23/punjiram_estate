import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
//#region resources/js/lib/utils.ts
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function formatDate(value) {
	if (!value) return "—";
	return new Intl.DateTimeFormat("en-IN", {
		day: "numeric",
		month: "short",
		year: "numeric"
	}).format(new Date(value));
}
/** Date and time, for logs: 14 Oct 2026, 10:42. */
function formatDateTime(value) {
	if (!value) return "—";
	return new Intl.DateTimeFormat("en-IN", {
		day: "numeric",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	}).format(new Date(value));
}
/** ₹ in Indian units: 1.2 Cr, 85 L. */
function formatPrice(value) {
	if (value === null || value === void 0) return "Price on request";
	if (value >= 1e7) return `₹${(value / 1e7).toFixed(2).replace(/\.?0+$/, "")} Cr`;
	if (value >= 1e5) return `₹${(value / 1e5).toFixed(2).replace(/\.?0+$/, "")} L`;
	return `₹${value.toLocaleString("en-IN")}`;
}
/** "2018-10-30" → "Oct 2018" (possession / completion dates are shown to the month). */
function formatMonth(value) {
	if (!value) return "—";
	return new Intl.DateTimeFormat("en-IN", {
		month: "short",
		year: "numeric"
	}).format(new Date(value));
}
/** [2, 3, 3.5] → "2, 3, 3.5 BHK" */
function bhkLabel(bhk) {
	return bhk.length ? `${bhk.join(", ")} BHK` : null;
}
function priceRange(min, max, onRequest) {
	if (onRequest || min === null) return "Price on request";
	return max && max !== min ? `${formatPrice(min)} – ${formatPrice(max)}` : formatPrice(min);
}
function statusLabel(status) {
	return {
		completed: "Ready to move",
		ongoing: "Under construction",
		extended: "Under construction (extended)",
		upcoming: "Upcoming",
		lapsed: "Lapsed",
		revoked: "Revoked",
		on_hold: "On hold"
	}[status] ?? status;
}
/** 1 sq m = 10.7639 sq ft */
function sqmToSqft(sqm) {
	return Math.round(sqm * 10.7639);
}
//#endregion
export { formatMonth as a, sqmToSqft as c, formatDateTime as i, statusLabel as l, cn as n, formatPrice as o, formatDate as r, priceRange as s, bhkLabel as t };

//# sourceMappingURL=utils-Dwg57jGR.js.map