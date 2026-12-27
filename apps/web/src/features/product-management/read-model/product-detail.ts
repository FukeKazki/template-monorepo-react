import type { ProductDto } from "../dto/product";
import { toPriceLabel } from "./price-label";

export const toProductDetail = (dto: ProductDto) => ({
  id: dto.id,
  name: dto.name,
  imageUrl: dto.imageUrl,
  priceLabel: toPriceLabel(dto.price),
});
export type ProductDetail = ReturnType<typeof toProductDetail>;
