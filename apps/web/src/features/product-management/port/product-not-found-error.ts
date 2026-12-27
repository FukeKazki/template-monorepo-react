import { TaggedError } from "better-result";
import type { ProductId } from "../dto/product-id";

export class ProductNotFoundError extends TaggedError("ProductNotFoundError")<{
  id: ProductId;
}> {}
