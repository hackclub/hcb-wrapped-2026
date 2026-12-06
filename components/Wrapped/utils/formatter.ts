export const USDollar = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
});

export const USDollarNoCents = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
});

const toPercent = (decimal: number) =>
    Math.round((decimal + Number.EPSILON) * 100 * 100) / 100;

// `ranking` is the share of spenders ahead of the user, so the top spender is 0.
// Never claim anyone is in the top 0%.
export const topSpenderPercent = (ranking: number) =>
    Math.max(toPercent(ranking), 0.01);

export const spentMoreThanPercent = (ranking: number) => toPercent(1 - ranking);
