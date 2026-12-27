import * as v from "valibot";
import type { apiClient } from "@/lib/hono/client";
import { ProductListDtoSchema } from "../dto/product";
import {
  type FetchProductList,
  FetchProductListError,
  InvalidProductListError,
} from "../port/fetch-product-list";

export const fetchProductList =
  (client: typeof apiClient): FetchProductList =>
  async () => {
    try {
      const res = await client.products.$get();
      if (res.status !== 200) {
        return new FetchProductListError({ cause: await res.json() });
      }
      const json: v.InferInput<typeof ProductListDtoSchema> = await res.json();
      const result = v.safeParse(ProductListDtoSchema, json);
      return result.success
        ? result.output
        : new InvalidProductListError({ issues: result.issues });
    } catch (cause) {
      return new FetchProductListError({ cause });
    }
  };
