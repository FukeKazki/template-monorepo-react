import type { ProductDto } from "../dto/product";
import { toPriceLabel } from "./price-label";

export const toProductListItem = (dto: ProductDto) => ({
  id: dto.id,
  name: dto.name,
  imageUrl: dto.imageUrl,
  priceLabel: toPriceLabel(dto.price),
});
export type ProductListItem = ReturnType<typeof toProductListItem>;

export const toProductList = (dtos: ProductDto[]) => dtos.map(toProductListItem);
