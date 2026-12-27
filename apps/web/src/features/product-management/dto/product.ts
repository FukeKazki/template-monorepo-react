import * as v from "valibot";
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

// APIの型とのズレは、repo/ でリクエストに渡すところで typecheck が検出する
export type CreateProductRequestDto = {
  name: string;
  price: number;
  imageUrl: string;
};

export type UpdateProductRequestDto = {
  name: string;
  price: number;
  imageUrl: string;
};
