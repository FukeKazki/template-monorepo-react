import * as v from "valibot";

export const ProductPriceSchema = v.pipe(
  v.number("価格を入力してください"),
  v.integer("価格は整数で入力してください"),
  v.minValue(0, "価格は0以上で入力してください"),
);
