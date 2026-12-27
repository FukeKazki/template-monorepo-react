import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { ProductPriceSchema } from "./product-price";

describe("ProductPriceSchema", () => {
  it.each([0, 1000])("【正常系】%s を受け付ける", (price) => {
    expect(v.parse(ProductPriceSchema, price)).toBe(price);
  });

  it.each([
    { price: -1, message: "価格は0以上で入力してください" },
    { price: 1.5, message: "価格は整数で入力してください" },
    { price: Number.NaN, message: "価格を入力してください" },
  ])("【異常系】$price は「$message」で拒否する", ({ price, message }) => {
    expect(v.safeParse(ProductPriceSchema, price).issues?.map((issue) => issue.message)).toEqual([
      message,
    ]);
  });
});
