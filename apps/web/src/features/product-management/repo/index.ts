import type { apiClient } from "@/lib/hono/client";
import type { ProductRepository } from "../port/product-repository";
import { createProduct } from "./create-product";
import { deleteProduct } from "./delete-product";
import { fetchProductDetail } from "./fetch-product-detail";
import { fetchProductList } from "./fetch-product-list";
import { updateProduct } from "./update-product";

export const createProductRepository = (client: typeof apiClient): ProductRepository => ({
  fetchProductList: fetchProductList(client),
  fetchProductDetail: fetchProductDetail(client),
  createProduct: createProduct(client),
  updateProduct: updateProduct(client),
  deleteProduct: deleteProduct(client),
});
