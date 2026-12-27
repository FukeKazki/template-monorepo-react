import type { apiClient } from "@/lib/hono/client";
import { type DeleteProduct, DeleteProductError } from "../port/delete-product";
import { ProductNotFoundError } from "../port/product-not-found-error";

export const deleteProduct =
  (client: typeof apiClient): DeleteProduct =>
  async (id) => {
    try {
      const res = await client.products[":id"].$delete({ param: { id } });
      if (res.status === 404) {
        return new ProductNotFoundError({ id });
      }
      if (res.status !== 204) {
        return new DeleteProductError({ cause: await res.json() });
      }
      return undefined;
    } catch (cause) {
      return new DeleteProductError({ cause });
    }
  };
