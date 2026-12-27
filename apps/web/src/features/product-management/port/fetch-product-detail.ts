import { TaggedError } from "better-result";
import type { BaseIssue } from "valibot";
import type { ProductDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import type { ProductNotFoundError } from "./product-not-found-error";

export class FetchProductDetailError extends TaggedError("FetchProductDetailError")<{
  cause?: unknown;
}> {
  override readonly message = "商品詳細の取得に失敗しました。";
}

export class InvalidProductDetailError extends TaggedError("InvalidProductDetailError")<{
  issues: BaseIssue<unknown>[];
}> {
  override readonly message = "商品データの形式が不正なため表示できません。";
}

export type FetchProductDetail = (
  id: ProductId,
) => Promise<
  ProductDto | ProductNotFoundError | InvalidProductDetailError | FetchProductDetailError
>;
