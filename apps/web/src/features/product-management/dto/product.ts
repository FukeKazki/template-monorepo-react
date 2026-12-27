import type { InferRequestType } from "hono/client";
import * as v from "valibot";
import type { apiClient } from "@/lib/hono/client";
import { ProductIdSchema } from "./product-id";

// APIレスポンスの検証だけを行う。表示用の変換は read-model/ に書く
export const ProductDtoSchema = v.object({
  id: ProductIdSchema,
  name: v.pipe(v.string(), v.nonEmpty()),
  price: v.number(),
  imageUrl: v.pipe(v.string(), v.nonEmpty(), v.url()),
});
export type ProductDto = v.InferOutput<typeof ProductDtoSchema>;

export const ProductListDtoSchema = v.array(ProductDtoSchema);

export type CreateProductRequestDto = InferRequestType<typeof apiClient.products.$post>["json"];
export type UpdateProductRequestDto = InferRequestType<
  (typeof apiClient.products)[":id"]["$put"]
>["json"];
