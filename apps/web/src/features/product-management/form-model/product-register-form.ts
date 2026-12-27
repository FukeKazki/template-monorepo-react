import * as v from "valibot";
import type { CreateProductRequestDto } from "../dto/product";

export type ProductRegisterFormValues = {
  name: string;
  price: number;
  imageUrl: string;
};

export const ProductRegisterFormSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty("商品名を入力してください")),
  price: v.pipe(v.number("価格を入力してください"), v.minValue(0, "価格は0以上で入力してください")),
  imageUrl: v.pipe(
    v.string(),
    v.nonEmpty("画像URLを入力してください"),
    v.url("有効なURLを入力してください"),
  ),
}) satisfies v.GenericSchema<ProductRegisterFormValues>;

export const toCreateProductRequestDto = (
  values: ProductRegisterFormValues,
): CreateProductRequestDto => ({
  name: values.name,
  price: values.price,
  imageUrl: values.imageUrl,
});
