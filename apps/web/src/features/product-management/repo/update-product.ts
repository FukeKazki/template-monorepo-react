import * as v from "valibot";
import type { apiClient } from "@/lib/hono/client";
import { ProductDtoSchema } from "../dto/product";
import { ProductNotFoundError } from "../port/product-not-found-error";
import { type UpdateProduct, UpdateProductError } from "../port/update-product";

export const updateProduct =
  (client: typeof apiClient): UpdateProduct =>
  async (id, request) => {
    try {
      const res = await client.products[":id"].$put({ param: { id }, json: request });
      if (res.status === 404) {
        return new ProductNotFoundError({ id });
      }
      if (res.status !== 200) {
        return new UpdateProductError({ cause: await res.json() });
      }
      const json: v.InferInput<typeof ProductDtoSchema> = await res.json();
      const result = v.safeParse(ProductDtoSchema, json);
      return result.success ? result.output : new UpdateProductError({ cause: result.issues });
    } catch (cause) {
      return new UpdateProductError({ cause });
    }
  };
