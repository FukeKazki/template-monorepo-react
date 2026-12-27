import { queryOptions, useQuery, type UseQueryResult } from "@tanstack/react-query";
import { type ErrorOf, throwIfError } from "@/lib/tanstack-query/throw-if-error";
import type { ProductDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import {
  type ProductEditFormValues,
  toProductEditFormValues,
} from "../form-model/product-edit-form";
import type { FetchProductDetail } from "../port/fetch-product-detail";
import type { ProductRepository } from "../port/product-repository";
import { productKeys } from "../query/product-keys";
import { type ProductDetail, toProductDetail } from "../read-model/product-detail";
import { useProductRepository } from "./product-repository-context";

type ProductDetailError = ErrorOf<FetchProductDetail>;

// 下のフックはすべてこのクエリを使い、キャッシュのDTOを共有する
const productDetailQueryOptions = (repository: ProductRepository, id: ProductId) =>
  queryOptions<ProductDto, ProductDetailError, ProductDto, ReturnType<typeof productKeys.detail>>({
    queryKey: productKeys.detail(id),
    queryFn: async () => throwIfError(await repository.fetchProductDetail(id)),
    retry: false,
  });

export const useProductDetail = (
  id: ProductId,
): UseQueryResult<ProductDetail, ProductDetailError> =>
  useQuery({ ...productDetailQueryOptions(useProductRepository(), id), select: toProductDetail });

export const useProductEditFormValues = (
  id: ProductId,
): UseQueryResult<ProductEditFormValues, ProductDetailError> =>
  useQuery({
    ...productDetailQueryOptions(useProductRepository(), id),
    select: toProductEditFormValues,
  });
