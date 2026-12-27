import { apiClient } from "@/lib/hono/client";
import type { ProductId } from "../dto/product-id";
import { DeleteProductError, ProductNotFoundError } from "../error/product-errors";

export const deleteProduct = async (
  id: ProductId,
): Promise<undefined | ProductNotFoundError | DeleteProductError> => {
  try {
    const res = await apiClient.products[":id"].$delete({ param: { id } });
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
