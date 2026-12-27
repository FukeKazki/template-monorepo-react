import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { ProductListDtoSchema } from "../dto/product";
import { toProductList } from "./product-list";

describe("toProductList", () => {
  it("DTOを表示用の値だけに変換する", () => {
    const dtos = v.parse(ProductListDtoSchema, [
      { id: "1", name: "Product A", price: 1000, imageUrl: "https://example.com/product-a.jpg" },
      { id: "2", name: "Product B", price: 2000, imageUrl: "https://example.com/product-b.jpg" },
    ]);

    expect(toProductList(dtos)).toEqual([
      {
        id: "1",
        name: "Product A",
        imageUrl: "https://example.com/product-a.jpg",
        priceLabel: "￥1,000（税込）",
      },
      {
        id: "2",
        name: "Product B",
        imageUrl: "https://example.com/product-b.jpg",
        priceLabel: "￥2,000（税込）",
      },
    ]);
  });

  it("0件なら空配列を返す", () => {
    expect(toProductList([])).toEqual([]);
  });
});
