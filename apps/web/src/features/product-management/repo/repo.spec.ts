// @vitest-environment jsdom
// apiClient の baseURL が window.location を使うため jsdom で動かす
import { http, HttpResponse } from "msw";
import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { defaultProducts } from "@/lib/msw/handlers";
import { server } from "@/lib/msw/node";
import { ProductIdSchema } from "../dto/product-id";
import { CreateProductError } from "../port/create-product";
import { DeleteProductError } from "../port/delete-product";
import { FetchProductDetailError, InvalidProductDetailError } from "../port/fetch-product-detail";
import { FetchProductListError, InvalidProductListError } from "../port/fetch-product-list";
import { ProductNotFoundError } from "../port/product-not-found-error";
import { UpdateProductError } from "../port/update-product";
import { createProduct } from "./create-product";
import { deleteProduct } from "./delete-product";
import { fetchProductDetail } from "./fetch-product-detail";
import { fetchProductList } from "./fetch-product-list";
import { updateProduct } from "./update-product";

const id = v.parse(ProductIdSchema, "1");
const unknownId = v.parse(ProductIdSchema, "unknown");
const request = { name: "新商品", price: 1000, imageUrl: "https://example.com/new.jpg" };
const invalidProduct = { ...defaultProducts[0]!, imageUrl: "invalid-url" };

const operations = [
  {
    name: "fetchProductList",
    method: "get",
    path: "/api/products",
    run: () => fetchProductList(),
    expected: defaultProducts,
    failure: FetchProductListError,
    invalidBody: [defaultProducts[0]!, invalidProduct],
    invalid: InvalidProductListError,
  },
  {
    name: "fetchProductDetail",
    method: "get",
    path: "/api/products/:id",
    run: () => fetchProductDetail(id),
    expected: defaultProducts[0],
    failure: FetchProductDetailError,
    invalidBody: invalidProduct,
    invalid: InvalidProductDetailError,
  },
  {
    name: "createProduct",
    method: "post",
    path: "/api/products",
    run: () => createProduct(request),
    expected: undefined,
    failure: CreateProductError,
  },
  {
    name: "updateProduct",
    method: "put",
    path: "/api/products/:id",
    run: () => updateProduct(id, request),
    expected: undefined,
    failure: UpdateProductError,
  },
  {
    name: "deleteProduct",
    method: "delete",
    path: "/api/products/:id",
    run: () => deleteProduct(id),
    expected: undefined,
    failure: DeleteProductError,
  },
] as const;

describe.each(operations)("$name", ({ method, path, run, expected, failure, ...rest }) => {
  it("成功したら結果を返す", async () => {
    expect(await run()).toEqual(expected);
  });

  it("500なら失敗のエラーを返す", async () => {
    const body = { message: "Internal Server Error" };
    server.use(http[method](path, () => HttpResponse.json(body, { status: 500 })));

    const result = await run();

    expect(result).toBeInstanceOf(failure);
    expect(result).toMatchObject({ cause: body });
  });

  it("通信に失敗したら、throwせず失敗のエラーを返す", async () => {
    server.use(http[method](path, () => HttpResponse.error()));

    expect(await run()).toBeInstanceOf(failure);
  });

  // レスポンスの本文を使わない登録・更新・削除は対象外
  if ("invalid" in rest) {
    it("レスポンスの形が不正ならエラーを返す", async () => {
      server.use(http[method](path, () => HttpResponse.json(rest.invalidBody)));

      expect(await run()).toBeInstanceOf(rest.invalid);
    });
  }
});

describe.each([
  {
    name: "createProduct",
    method: "post",
    path: "/api/products",
    status: 201,
    run: () => createProduct(request),
  },
  {
    name: "updateProduct",
    method: "put",
    path: "/api/products/1",
    status: 200,
    run: () => updateProduct(id, request),
  },
] as const)("$name の送信", ({ method, path, status, run }) => {
  it("リクエストの内容をそのまま送り、レスポンスの形が不正でも成功として扱う", async () => {
    let sent: unknown;
    server.use(
      http[method](path, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json(invalidProduct, { status });
      }),
    );

    expect(await run()).toBeUndefined();
    expect(sent).toEqual(request);
  });
});

describe("存在しない商品", () => {
  it.each([
    ["fetchProductDetail", () => fetchProductDetail(unknownId)],
    ["updateProduct", () => updateProduct(unknownId, request)],
    ["deleteProduct", () => deleteProduct(unknownId)],
  ])("%s は404でProductNotFoundErrorを返す", async (_name, run) => {
    const result = await run();

    expect(result).toBeInstanceOf(ProductNotFoundError);
    expect(result).toMatchObject({ id: unknownId });
  });
});
