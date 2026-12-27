import { TaggedError } from "better-result";
import type { ProductDto, UpdateProductRequestDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import type { ProductNotFoundError } from "./product-not-found-error";

export class UpdateProductError extends TaggedError("UpdateProductError")<{
  cause?: unknown;
}> {}

export type UpdateProduct = (
  id: ProductId,
  request: UpdateProductRequestDto,
) => Promise<ProductDto | ProductNotFoundError | UpdateProductError>;
