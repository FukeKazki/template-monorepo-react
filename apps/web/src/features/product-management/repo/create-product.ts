import * as v from "valibot";
import type { apiClient } from "@/lib/hono/client";
import { ProductDtoSchema } from "../dto/product";
import { type CreateProduct, CreateProductError } from "../port/create-product";

export const createProduct =
  (client: typeof apiClient): CreateProduct =>
  async (request) => {
    try {
      const res = await client.products.$post({ json: request });
      if (res.status !== 201) {
        return new CreateProductError({ cause: await res.json() });
      }
      const json: v.InferInput<typeof ProductDtoSchema> = await res.json();
      const result = v.safeParse(ProductDtoSchema, json);
      return result.success ? result.output : new CreateProductError({ cause: result.issues });
    } catch (cause) {
      return new CreateProductError({ cause });
    }
  };
