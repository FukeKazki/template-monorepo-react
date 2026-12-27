import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { ProductDtoSchema } from "../dto/product";
import { toProductDetail } from "./product-detail";

describe("toProductDetail", () => {
  it("DTOを表示用の値だけに変換する", () => {
    const dto = v.parse(ProductDtoSchema, {
      id: "1",
      name: "Product A",
      price: 1000,
      imageUrl: "https://example.com/product-a.jpg",
    });

    expect(toProductDetail(dto)).toEqual({
      id: "1",
      name: "Product A",
      imageUrl: "https://example.com/product-a.jpg",
      priceLabel: "￥1,000（税込）",
    });
  });
});
