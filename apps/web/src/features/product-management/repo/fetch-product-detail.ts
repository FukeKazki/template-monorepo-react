import * as v from "valibot";
import { apiClient } from "@/lib/hono/client";
import { type ProductDto, ProductDtoSchema } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import {
  FetchProductDetailError,
  InvalidProductDetailError,
  ProductNotFoundError,
} from "../error/product-errors";

export const fetchProductDetail = async (
  id: ProductId,
): Promise<
  ProductDto | ProductNotFoundError | InvalidProductDetailError | FetchProductDetailError
> => {
  try {
    const res = await apiClient.products[":id"].$get({ param: { id } });
    if (res.status === 404) {
      return new ProductNotFoundError({ id });
    }
    if (res.status !== 200) {
      return new FetchProductDetailError({ cause: await res.json() });
    }
    const json: v.InferInput<typeof ProductDtoSchema> = await res.json();
    const result = v.safeParse(ProductDtoSchema, json);
    return result.success
      ? result.output
      : new InvalidProductDetailError({ issues: result.issues });
  } catch (cause) {
    return new FetchProductDetailError({ cause });
  }
};
