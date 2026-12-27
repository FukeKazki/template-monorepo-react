import { useQuery } from "@tanstack/react-query";
import type { ProductId } from "../dto/product-id";
import { toProductDetail } from "../read-model/product-detail";
import { productDetailQueryOptions } from "./product-queries";

export const useProductDetail = (id: ProductId) =>
  useQuery({ ...productDetailQueryOptions(id), select: toProductDetail });
