import { describe, expect, it } from "vitest";
import { toCreateProductRequestDto } from "./product-register-form";

describe("toCreateProductRequestDto", () => {
  it("フォーム値を登録リクエストのDTOに変換する", () => {
    const values = {
      name: "Product A",
      price: 1000,
      imageUrl: "https://example.com/product-a.jpg",
    };

    expect(toCreateProductRequestDto(values)).toEqual({
      name: "Product A",
      price: 1000,
      imageUrl: "https://example.com/product-a.jpg",
    });
  });
});
