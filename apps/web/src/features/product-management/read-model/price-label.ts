const priceFormatter = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
});

export const toPriceLabel = (price: number) => priceFormatter.format(price);
