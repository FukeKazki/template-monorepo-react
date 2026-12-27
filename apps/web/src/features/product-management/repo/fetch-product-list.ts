import * as v from "valibot";
import { apiClient } from "@/lib/hono/client";
import { type ProductDto, ProductListDtoSchema } from "../dto/product";
import { FetchProductListError, InvalidProductListError } from "../error/product-errors";

export const fetchProductList = async (): Promise<
  ProductDto[] | InvalidProductListError | FetchProductListError
> => {
  try {
    const res = await apiClient.products.$get();
    if (res.status !== 200) {
      return new FetchProductListError({ cause: await res.json() });
    }
    const json: v.InferInput<typeof ProductListDtoSchema> = await res.json();
    const result = v.safeParse(ProductListDtoSchema, json);
    return result.success ? result.output : new InvalidProductListError({ issues: result.issues });
  } catch (cause) {
    return new FetchProductListError({ cause });
  }
};
