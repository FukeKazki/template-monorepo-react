import type { ProductDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import { toPriceLabel } from "./price-label";

export type ProductListItem = {
  id: ProductId;
  name: string;
  imageUrl: string;
  priceLabel: string;
};

export const toProductListItem = (dto: ProductDto): ProductListItem => ({
  id: dto.id,
  name: dto.name,
  imageUrl: dto.imageUrl,
  priceLabel: toPriceLabel(dto.price),
});

export const toProductList = (dtos: ProductDto[]): ProductListItem[] => dtos.map(toProductListItem);
