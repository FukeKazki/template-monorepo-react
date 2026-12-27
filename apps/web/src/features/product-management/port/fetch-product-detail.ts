import { TaggedError } from "better-result";
import type { BaseIssue } from "valibot";
import type { ProductDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import type { ProductNotFoundError } from "./product-not-found-error";

export class FetchProductDetailError extends TaggedError("FetchProductDetailError")<{
  cause?: unknown;
}> {}

export class InvalidProductDetailError extends TaggedError("InvalidProductDetailError")<{
  issues: BaseIssue<unknown>[];
}> {}

export type FetchProductDetail = (
  id: ProductId,
) => Promise<
  ProductDto | ProductNotFoundError | InvalidProductDetailError | FetchProductDetailError
>;
