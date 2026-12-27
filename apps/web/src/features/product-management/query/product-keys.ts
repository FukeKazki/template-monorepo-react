import type { ProductId } from "../dto/product-id";

// hooks/ のクエリと mutation/ の invalidate / remove で共有するキー
export const productKeys = {
  list: () => ["productList"] as const,
  detail: (id: ProductId) => ["productDetail", id] as const,
};
