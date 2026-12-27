import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { ProductListDtoSchema } from "./product";

const product = {
  id: "1",
  name: "Product A",
  price: 1000,
  imageUrl: "https://example.com/product-a.jpg",
};

describe("ProductListDtoSchema", () => {
  it("【正常系】DTOを変換せずそのまま返す", () => {
    expect(v.parse(ProductListDtoSchema, [product])).toEqual([product]);
  });

  it("【異常系】不正な要素が1つでもあれば全体をエラーにする", () => {
    expect(() => v.parse(ProductListDtoSchema, [product, { ...product, name: "" }])).toThrow(
      v.ValiError,
    );
  });
});
