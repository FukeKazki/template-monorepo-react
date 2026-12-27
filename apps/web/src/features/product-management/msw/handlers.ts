import { http, HttpResponse } from "msw";
import { PRODUCT_EXAMPLES, type ProductResponse } from "./examples";

const NOT_FOUND_MESSAGE = "商品が見つかりません";

const findProduct = (id: string | readonly string[] | undefined) =>
  PRODUCT_EXAMPLES.find((product) => product.id === id);

export const productHandlers = [
  http.get("/api/products", () => HttpResponse.json(PRODUCT_EXAMPLES)),
  http.post("/api/products", async ({ request }) => {
    const body = (await request.json()) as Omit<ProductResponse, "id">;
    return HttpResponse.json({ id: crypto.randomUUID(), ...body } satisfies ProductResponse, {
      status: 201,
    });
  }),
  http.get("/api/products/:id", ({ params }) => {
    const product = findProduct(params["id"]);
    if (!product) {
      return HttpResponse.json({ message: NOT_FOUND_MESSAGE }, { status: 404 });
    }
    return HttpResponse.json(product);
  }),
  http.put("/api/products/:id", async ({ params, request }) => {
    const product = findProduct(params["id"]);
    if (!product) {
      return HttpResponse.json({ message: NOT_FOUND_MESSAGE }, { status: 404 });
    }
    const body = (await request.json()) as Omit<ProductResponse, "id">;
    return HttpResponse.json({ id: product.id, ...body } satisfies ProductResponse);
  }),
  http.delete("/api/products/:id", ({ params }) => {
    const product = findProduct(params["id"]);
    if (!product) {
      return HttpResponse.json({ message: NOT_FOUND_MESSAGE }, { status: 404 });
    }
    return new HttpResponse(null, { status: 204 });
  }),
];
