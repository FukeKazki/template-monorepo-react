import * as v from "valibot";
import type { ProductDto, UpdateProductRequestDto } from "../../dto/product";

// フォーム値を検証し、リクエストDTOに変換する
export const ProductEditFormSchema = v.pipe(
  v.object({
    name: v.pipe(v.string(), v.nonEmpty("商品名を入力してください")),
    price: v.pipe(
      v.number("価格を入力してください"),
      v.minValue(0, "価格は0以上で入力してください"),
    ),
    imageUrl: v.pipe(
      v.string(),
      v.nonEmpty("画像URLを入力してください"),
      v.url("有効なURLを入力してください"),
    ),
  }),
  v.transform((values): UpdateProductRequestDto => ({
    name: values.name,
    price: values.price,
    imageUrl: values.imageUrl,
  })),
);

export type ProductEditFormValues = v.InferInput<typeof ProductEditFormSchema>;

export const toProductEditFormValues = (dto: ProductDto): ProductEditFormValues => ({
  name: dto.name,
  price: dto.price,
  imageUrl: dto.imageUrl,
});
