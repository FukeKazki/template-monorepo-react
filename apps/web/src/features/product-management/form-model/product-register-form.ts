import * as v from "valibot";
import type { CreateProductRequestDto } from "../dto/product";
import { ProductPriceSchema } from "./product-price";

export type ProductRegisterFormValues = {
  name: string;
  price: number;
  imageUrl: string;
};

export const ProductRegisterFormSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty("商品名を入力してください")),
  price: ProductPriceSchema,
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
