import type { ProductDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import { toPriceLabel } from "./price-label";

export type ProductDetail = {
  id: ProductId;
  name: string;
  imageUrl: string;
  priceLabel: string;
};

export const toProductDetail = (dto: ProductDto): ProductDetail => ({
  id: dto.id,
  name: dto.name,
  imageUrl: dto.imageUrl,
  priceLabel: toPriceLabel(dto.price),
});
