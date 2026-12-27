import { queryOptions, useQuery } from "@tanstack/react-query";
import type { ProductId } from "../dto/product-id";
import { toProductEditFormValues } from "../form-model/product-edit-form";
import { fetchProductDetail, productKeys } from "../query/product-queries";
import { toProductDetail } from "../read-model/product-detail";

// コンポーネントが取得結果のエラーを見分けるために使う
export { ProductNotFoundError } from "../query/product-queries";

// 下のフックはすべてこのクエリを使い、キャッシュのDTOを共有する
const productDetailQueryOptions = (id: ProductId) =>
  queryOptions({
    queryKey: productKeys.detail(id),
    queryFn: () => fetchProductDetail(id),
    retry: false,
  });

export const useProductDetail = (id: ProductId) =>
  useQuery({ ...productDetailQueryOptions(id), select: toProductDetail });

export const useProductEditFormValues = (id: ProductId) =>
  useQuery({ ...productDetailQueryOptions(id), select: toProductEditFormValues });
