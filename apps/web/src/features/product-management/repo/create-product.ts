import { apiClient } from "@/lib/hono/client";
import { type CreateProduct, CreateProductError } from "../port/create-product";

export const createProduct: CreateProduct = async (request) => {
  try {
    const res = await apiClient.products.$post({ json: request });
    if (res.status !== 201) {
      return new CreateProductError({ cause: await res.json() });
    }
    // 保存は済んでいるため、本文の形が不正でも失敗にしない（失敗と見せると二重送信につながる）
    return undefined;
  } catch (cause) {
    return new CreateProductError({ cause });
  }
};
