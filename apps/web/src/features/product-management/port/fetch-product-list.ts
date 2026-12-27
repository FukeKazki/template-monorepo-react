import { TaggedError } from "better-result";
import type { BaseIssue } from "valibot";
import type { ProductDto } from "../dto/product";

export class FetchProductListError extends TaggedError("FetchProductListError")<{
  cause?: unknown;
}> {}

export class InvalidProductListError extends TaggedError("InvalidProductListError")<{
  issues: BaseIssue<unknown>[];
}> {}

export type FetchProductList = () => Promise<
  ProductDto[] | InvalidProductListError | FetchProductListError
>;
