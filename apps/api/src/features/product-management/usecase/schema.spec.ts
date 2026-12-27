import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { CreateProductRequestSchema, UpdateProductRequestSchema } from "./schema";

describe.each([
  { name: "CreateProductRequestSchema", schema: CreateProductRequestSchema },
  { name: "UpdateProductRequestSchema", schema: UpdateProductRequestSchema },
])("$name の価格", ({ schema }) => {
  const accepts = (price: number) =>
    v.safeParse(schema, {
      name: "Product A",
      price,
      imageUrl: "https://example.com/product-a.jpg",
    }).success;

  it.each([0, 1000])("【正常系】%s を受け付ける", (price) => {
    expect(accepts(price)).toBe(true);
  });

  it.each([-1, 1.5])("【異常系】%s を拒否する", (price) => {
    expect(accepts(price)).toBe(false);
  });
});
