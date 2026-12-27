import { TaggedError } from "better-result";
import type { ProductId } from "../dto/product-id";
import type { ProductNotFoundError } from "./product-not-found-error";

export class DeleteProductError extends TaggedError("DeleteProductError")<{
  cause?: unknown;
}> {}

export type DeleteProduct = (
  id: ProductId,
) => Promise<undefined | ProductNotFoundError | DeleteProductError>;
