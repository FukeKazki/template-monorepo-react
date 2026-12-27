import type { InferResponseType } from "hono/client";
import type { apiClient } from "@/lib/hono/client";

// レスポンスの形は Hono RPC の型から引く（api側のスキーマを変えるとここが型エラーになる）
export type ProductResponse = InferResponseType<(typeof apiClient.products)[":id"]["$get"], 200>;

export const PRODUCT_EXAMPLES: readonly Readonly<ProductResponse>[] = [
  {
    id: "1",
    name: "ワイヤレスマウス",
    price: 2980,
    imageUrl: "https://picsum.photos/seed/mouse/100",
  },
  {
    id: "2",
    name: "メカニカルキーボード",
    price: 12800,
    imageUrl: "https://picsum.photos/seed/keyboard/100",
  },
  { id: "3", name: "USB-Cハブ", price: 4500, imageUrl: "https://picsum.photos/seed/hub/100" },
];
