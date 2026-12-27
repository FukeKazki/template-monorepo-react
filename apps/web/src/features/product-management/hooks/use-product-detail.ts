import { queryOptions, useQuery } from "@tanstack/react-query";
import type { ProductId } from "../dto/product-id";
import { fetchProductDetail, productKeys } from "../query/product-queries";
import { toProductDetail } from "../read-model/product-detail";

export const productDetailQueryOptions = (id: ProductId) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: () => fetchProductDetail(id),
    retry: false,
  });

export const useProductDetail = (id: ProductId) =>
  useQuery({ ...productDetailQueryOptions(id), select: toProductDetail });
