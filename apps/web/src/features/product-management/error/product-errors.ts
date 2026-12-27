import { TaggedError } from "better-result";
import type { BaseIssue } from "valibot";
import type { ProductId } from "../dto/product-id";

export class ProductNotFoundError extends TaggedError("ProductNotFoundError")<{
  id: ProductId;
}> {
  override readonly message = "商品が見つかりませんでした。";
}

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

export class CreateProductError extends TaggedError("CreateProductError")<{
  cause?: unknown;
}> {
  override readonly message = "商品の登録に失敗しました。";
}

export class UpdateProductError extends TaggedError("UpdateProductError")<{
  cause?: unknown;
}> {
  override readonly message = "商品の更新に失敗しました。";
}

export class DeleteProductError extends TaggedError("DeleteProductError")<{
  cause?: unknown;
}> {
  override readonly message = "商品の削除に失敗しました。";
}
