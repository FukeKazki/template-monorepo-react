import { queryOptions, useQuery, type UseQueryResult } from "@tanstack/react-query";
import { type ErrorOf, throwIfError } from "@/lib/tanstack-query/throw-if-error";
import type { ProductDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import {
  type ProductEditFormValues,
  toProductEditFormValues,
} from "../form-model/product-edit-form";
import { type FetchProductDetail, InvalidProductDetailError } from "../port/fetch-product-detail";
import { ProductNotFoundError } from "../port/product-not-found-error";
import { productKeys } from "./product-keys";
import { type ProductDetail, toProductDetail } from "../read-model/product-detail";
import { fetchProductDetail } from "../repo/fetch-product-detail";

type ProductDetailError = ErrorOf<FetchProductDetail>;

// 下のフックはすべてこのクエリを使い、キャッシュのDTOを共有する
const productDetailQueryOptions = (id: ProductId) =>
  queryOptions<ProductDto, ProductDetailError, ProductDto, ReturnType<typeof productKeys.detail>>({
    queryKey: productKeys.detail(id),
    queryFn: async () => throwIfError(await fetchProductDetail(id)),
    // 見つからない・形が不正な場合は再試行しても直らないため、すぐにエラー表示へ進める
    retry: (failureCount, error) =>
      !(error instanceof ProductNotFoundError || error instanceof InvalidProductDetailError) &&
      failureCount < 3,
  });

export const useProductDetail = (
  id: ProductId,
): UseQueryResult<ProductDetail, ProductDetailError> =>
  useQuery({ ...productDetailQueryOptions(id), select: toProductDetail });

export const useProductEditFormValues = (
  id: ProductId,
): UseQueryResult<ProductEditFormValues, ProductDetailError> =>
  useQuery({
    ...productDetailQueryOptions(id),
    select: toProductEditFormValues,
  });
