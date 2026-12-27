import { TaggedError } from "better-result";
import type { CreateProductRequestDto } from "../dto/product";

export class CreateProductError extends TaggedError("CreateProductError")<{
  cause?: unknown;
}> {
  override readonly message = "商品の登録に失敗しました。";
}

export type CreateProduct = (
  request: CreateProductRequestDto,
) => Promise<undefined | CreateProductError>;
