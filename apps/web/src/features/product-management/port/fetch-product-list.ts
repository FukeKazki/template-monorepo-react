import { TaggedError } from "better-result";
import type { BaseIssue } from "valibot";
import type { ProductDto } from "../dto/product";

export class FetchProductListError extends TaggedError("FetchProductListError")<{
  cause?: unknown;
}> {
  override readonly message = "商品一覧の取得に失敗しました。";
}

export class InvalidProductListError extends TaggedError("InvalidProductListError")<{
  issues: BaseIssue<unknown>[];
}> {
  override readonly message = "商品データの形式が不正なため表示できません。";
}

export type FetchProductList = () => Promise<
  ProductDto[] | InvalidProductListError | FetchProductListError
>;
