import { queryOptions, useQuery } from "@tanstack/react-query";
import { fetchProductList, productKeys } from "../query/product-queries";
import { toProductList } from "../read-model/product-list";

const productListQueryOptions = () =>
  queryOptions({
    queryKey: productKeys.list(),
    queryFn: fetchProductList,
  });

export const useProductList = () =>
  useQuery({ ...productListQueryOptions(), select: toProductList });
