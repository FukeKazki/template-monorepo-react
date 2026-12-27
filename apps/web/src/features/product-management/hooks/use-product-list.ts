import { queryOptions, useQuery, type UseQueryResult } from "@tanstack/react-query";
import { type ErrorOf, throwIfError } from "@/lib/tanstack-query/throw-if-error";
import type { ProductDto } from "../dto/product";
import { type FetchProductList, InvalidProductListError } from "../port/fetch-product-list";
import type { ProductRepository } from "../port/product-repository";
import { productKeys } from "../query/product-keys";
import { type ProductListItem, toProductList } from "../read-model/product-list";
import { useProductRepository } from "./product-repository-context";

type ProductListError = ErrorOf<FetchProductList>;

const productListQueryOptions = (repository: ProductRepository) =>
  queryOptions<ProductDto[], ProductListError, ProductDto[], ReturnType<typeof productKeys.list>>({
    queryKey: productKeys.list(),
    queryFn: async () => throwIfError(await repository.fetchProductList()),
    // 不正なデータは再試行しても直らないため、すぐにエラー表示へ進める
    retry: (failureCount, error) => !(error instanceof InvalidProductListError) && failureCount < 3,
  });

export const useProductList = (): UseQueryResult<ProductListItem[], ProductListError> =>
  useQuery({ ...productListQueryOptions(useProductRepository()), select: toProductList });
