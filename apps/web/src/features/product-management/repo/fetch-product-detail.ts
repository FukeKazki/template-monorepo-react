import * as v from "valibot";
import type { apiClient } from "@/lib/hono/client";
import { ProductDtoSchema } from "../dto/product";
import {
  type FetchProductDetail,
  FetchProductDetailError,
  InvalidProductDetailError,
} from "../port/fetch-product-detail";
import { ProductNotFoundError } from "../port/product-not-found-error";

export const fetchProductDetail =
  (client: typeof apiClient): FetchProductDetail =>
  async (id) => {
    try {
      const res = await client.products[":id"].$get({ param: { id } });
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
