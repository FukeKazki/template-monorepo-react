const priceFormatter = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
});

export const toPriceLabel = (price: number): string => `${priceFormatter.format(price)}（税込）`;
