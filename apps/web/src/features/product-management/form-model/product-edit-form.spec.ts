import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { ProductDtoSchema } from "../dto/product";
import { toProductEditFormValues, toUpdateProductRequestDto } from "./product-edit-form";

describe("toProductEditFormValues", () => {
  it("DTOを編集フォームの初期値に変換する（idは含めず、価格は数値のまま）", () => {
    const dto = v.parse(ProductDtoSchema, {
      id: "1",
      name: "Product A",
      price: 1000,
      imageUrl: "https://example.com/product-a.jpg",
    });

    expect(toProductEditFormValues(dto)).toEqual({
      name: "Product A",
      price: 1000,
      imageUrl: "https://example.com/product-a.jpg",
    });
  });
});

describe("toUpdateProductRequestDto", () => {
  it("フォーム値を更新リクエストのDTOに変換する", () => {
    const values = {
      name: "Product A",
      price: 1000,
      imageUrl: "https://example.com/product-a.jpg",
    };

    expect(toUpdateProductRequestDto(values)).toEqual({
      name: "Product A",
      price: 1000,
      imageUrl: "https://example.com/product-a.jpg",
    });
  });
});
