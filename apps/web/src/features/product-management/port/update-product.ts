import { TaggedError } from "better-result";
import type { UpdateProductRequestDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import type { ProductNotFoundError } from "./product-not-found-error";

export class UpdateProductError extends TaggedError("UpdateProductError")<{
  cause?: unknown;
}> {
  override readonly message = "商品の更新に失敗しました。";
}

export type UpdateProduct = (
  id: ProductId,
  request: UpdateProductRequestDto,
) => Promise<undefined | ProductNotFoundError | UpdateProductError>;
