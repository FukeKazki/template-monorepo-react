import { TaggedError } from "better-result";
import type { ProductId } from "../dto/product-id";
import type { ProductNotFoundError } from "./product-not-found-error";

export class DeleteProductError extends TaggedError("DeleteProductError")<{
  cause?: unknown;
}> {
  override readonly message = "商品の削除に失敗しました。";
}

export type DeleteProduct = (
  id: ProductId,
) => Promise<undefined | ProductNotFoundError | DeleteProductError>;
