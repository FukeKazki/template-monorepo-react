import * as v from "valibot";
import type { ProductDto, UpdateProductRequestDto } from "../dto/product";
import { ProductPriceSchema } from "./product-price";

export type ProductEditFormValues = {
  name: string;
  price: number;
  imageUrl: string;
};

export const ProductEditFormSchema = v.object({
  name: v.pipe(v.string(), v.nonEmpty("商品名を入力してください")),
  price: ProductPriceSchema,
  imageUrl: v.pipe(
    v.string(),
    v.nonEmpty("画像URLを入力してください"),
    v.url("有効なURLを入力してください"),
  ),
}) satisfies v.GenericSchema<ProductEditFormValues>;

export const toProductEditFormValues = (dto: ProductDto): ProductEditFormValues => ({
  name: dto.name,
  price: dto.price,
  imageUrl: dto.imageUrl,
});

export const toUpdateProductRequestDto = (
  values: ProductEditFormValues,
): UpdateProductRequestDto => ({
  name: values.name,
  price: values.price,
  imageUrl: values.imageUrl,
});
