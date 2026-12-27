import { useQuery } from "@tanstack/react-query";
import { toProductList } from "../read-model/product-list";
import { productListQueryOptions } from "./product-queries";

export const useProductList = () =>
  useQuery({ ...productListQueryOptions(), select: toProductList });
