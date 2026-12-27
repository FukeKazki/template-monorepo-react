import type { CreateProduct } from "./create-product";
import type { DeleteProduct } from "./delete-product";
import type { FetchProductDetail } from "./fetch-product-detail";
import type { FetchProductList } from "./fetch-product-list";
import type { UpdateProduct } from "./update-product";

// 失敗は throw せず、各関数の戻り値のエラーで返す
export type ProductRepository = {
  fetchProductList: FetchProductList;
  fetchProductDetail: FetchProductDetail;
  createProduct: CreateProduct;
  updateProduct: UpdateProduct;
  deleteProduct: DeleteProduct;
};
