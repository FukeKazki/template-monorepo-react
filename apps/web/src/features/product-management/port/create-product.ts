import { TaggedError } from "better-result";
import type { CreateProductRequestDto, ProductDto } from "../dto/product";

export class CreateProductError extends TaggedError("CreateProductError")<{
  cause?: unknown;
}> {}

export type CreateProduct = (
  request: CreateProductRequestDto,
) => Promise<ProductDto | CreateProductError>;
