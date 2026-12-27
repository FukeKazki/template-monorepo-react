import { TaggedError } from "better-result";
import * as v from "valibot";
import { apiClient } from "@/lib/hono/client";
import { type ProductDto, ProductDtoSchema, ProductListDtoSchema } from "../dto/product";
import type { ProductId } from "../dto/product-id";

// hooks/ のクエリと mutation/ の invalidate / remove で共有するキー
export const productKeys = {
  list: () => ["productList"] as const,
  detail: (id: ProductId) => ["productDetail", id] as const,
};

export class FetchProductListError extends TaggedError("FetchProductListError")<{
  cause?: unknown;
}> {}

export class FetchProductDetailError extends TaggedError("FetchProductDetailError")<{
  cause?: unknown;
}> {}

export class ProductNotFoundError extends TaggedError("ProductNotFoundError")<{
  id: string;
}> {}

// v.parse の引数は unknown なので、json を InferInput で受けてAPIの型とのズレを typecheck で検出する

export const fetchProductList = async (): Promise<ProductDto[]> => {
  const res = await apiClient.products.$get();
  if (res.status !== 200) {
    throw new FetchProductListError({ cause: await res.json() });
  }
  const json: v.InferInput<typeof ProductListDtoSchema> = await res.json();
  return v.parse(ProductListDtoSchema, json);
};

export const fetchProductDetail = async (id: ProductId): Promise<ProductDto> => {
  const res = await apiClient.products[":id"].$get({ param: { id } });
  if (res.status === 404) {
    throw new ProductNotFoundError({ id });
  }
  if (res.status !== 200) {
    throw new FetchProductDetailError({ cause: await res.json() });
  }
  const json: v.InferInput<typeof ProductDtoSchema> = await res.json();
  return v.parse(ProductDtoSchema, json);
};
