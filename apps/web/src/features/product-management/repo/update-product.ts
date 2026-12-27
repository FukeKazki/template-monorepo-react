import { apiClient } from "@/lib/hono/client";
import type { UpdateProductRequestDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import { ProductNotFoundError, UpdateProductError } from "../error/product-errors";

export const updateProduct = async (
  id: ProductId,
  request: UpdateProductRequestDto,
): Promise<undefined | ProductNotFoundError | UpdateProductError> => {
  try {
    const res = await apiClient.products[":id"].$put({ param: { id }, json: request });
    if (res.status === 404) {
      return new ProductNotFoundError({ id });
    }
    if (res.status !== 200) {
      return new UpdateProductError({ cause: await res.json() });
    }
    // 保存は済んでいるため、本文の形が不正でも失敗にしない（失敗と見せると二重送信につながる）
    return undefined;
  } catch (cause) {
    return new UpdateProductError({ cause });
  }
};
