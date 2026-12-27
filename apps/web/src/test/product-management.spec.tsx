// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, expect, it, vi } from "vitest";
import { PRODUCT_EXAMPLES, type ProductResponse } from "@/features/product-management/msw/examples";
import { server } from "@/lib/msw/node";
import { routeTree } from "@/routeTree.gen";

const target = PRODUCT_EXAMPLES[0]!;
const other = PRODUCT_EXAMPLES[1]!;

// 登録・更新・削除の結果を次の取得に反映するサーバー
const useStatefulServer = () => {
  let products: ProductResponse[] = [...PRODUCT_EXAMPLES];
  server.use(
    http.get("/api/products", () => HttpResponse.json(products)),
    http.post("/api/products", async ({ request }) => {
      const product = { id: "new", ...((await request.json()) as Omit<ProductResponse, "id">) };
      products = [...products, product];
      return HttpResponse.json(product, { status: 201 });
    }),
    http.get("/api/products/:id", ({ params }) => {
      const product = products.find(({ id }) => id === params["id"]);
      return product
        ? HttpResponse.json(product)
        : HttpResponse.json({ message: "商品が見つかりません" }, { status: 404 });
    }),
    http.put("/api/products/:id", async ({ params, request }) => {
      const product = {
        id: String(params["id"]),
        ...((await request.json()) as Omit<ProductResponse, "id">),
      };
      products = products.map((current) => (current.id === product.id ? product : current));
      return HttpResponse.json(product);
    }),
    http.delete("/api/products/:id", ({ params }) => {
      products = products.filter(({ id }) => id !== params["id"]);
      return new HttpResponse(null, { status: 204 });
    }),
  );
};

const openApp = (path = "/") => {
  // 画面を開いたときの自動再取得を止め、更新系のフックがキャッシュを更新しないと失敗するようにする
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retryDelay: 0 } },
  });
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { queryClient, router };
};

const openDetail = async (name: string) => {
  const row = (await screen.findByText(name)).closest("tr")!;
  await userEvent.click(within(row).getByRole("link", { name: "詳細を見る" }));
  await screen.findByRole("heading", { name });
};

beforeEach(() => {
  // jsdomに無いscrollToを、画面遷移時にTanStack Routerが呼ぶ
  vi.stubGlobal("scrollTo", vi.fn());
  useStatefulServer();
});

it("登録した商品が一覧に出る", async () => {
  openApp();
  await screen.findByText(target.name);

  await userEvent.type(screen.getByLabelText("商品名"), "新商品");
  await userEvent.type(screen.getByLabelText("画像URL"), "https://example.com/new.jpg");
  await userEvent.click(screen.getByRole("button", { name: "登録する" }));

  await expect(screen.findByText("新商品")).resolves.toBeInTheDocument();
});

it("更新した値が詳細と一覧に出る", async () => {
  openApp();
  await openDetail(target.name);

  await userEvent.click(screen.getByRole("button", { name: "編集する" }));
  const nameInput = await screen.findByLabelText("商品名");
  await userEvent.clear(nameInput);
  await userEvent.type(nameInput, "更新後の商品名");
  await userEvent.click(screen.getByRole("button", { name: "更新する" }));

  // 詳細に移って最初に出る商品名が、古い値ではないこと
  await expect(screen.findByRole("heading")).resolves.toHaveTextContent("更新後の商品名");

  await userEvent.click(screen.getByRole("link", { name: "← 商品一覧に戻る" }));
  await expect(screen.findByText("更新後の商品名")).resolves.toBeInTheDocument();
});

it("削除した商品が一覧から消え、詳細も開けない", async () => {
  const { router } = openApp();
  await openDetail(target.name);

  await userEvent.click(screen.getByRole("button", { name: "削除する" }));
  const dialog = await screen.findByRole("alertdialog");
  await userEvent.click(within(dialog).getByRole("button", { name: "削除する" }));

  await screen.findByRole("heading", { name: "商品一覧" });
  await screen.findByText(other.name);
  await vi.waitFor(() => expect(screen.queryByText(target.name)).not.toBeInTheDocument());

  await router.navigate({ href: `/products/${target.id}` });
  await expect(screen.findByText("商品が見つかりませんでした。")).resolves.toBeInTheDocument();
});

it.each([
  { path: "/", api: "/api/products" },
  { path: `/products/${target.id}`, api: "/api/products/:id" },
])("$path は再取得に失敗しても、表示中の商品を消さない", async ({ path, api }) => {
  const { queryClient } = openApp(path);
  await screen.findByText(target.name);

  const onFetch = vi.fn(() => HttpResponse.json({ message: "error" }, { status: 500 }));
  server.use(http.get(api, onFetch));
  await queryClient.refetchQueries();

  // 初回 + 再試行3回
  expect(onFetch).toHaveBeenCalledTimes(4);
  expect(screen.getByText(target.name)).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it.each([
  {
    reason: "見つからない",
    respond: () => HttpResponse.json({ message: "error" }, { status: 404 }),
    message: "商品が見つかりませんでした。",
  },
  {
    reason: "形が不正",
    respond: () => HttpResponse.json({ ...target, imageUrl: "invalid-url" }),
    message: "商品データの形式が不正なため表示できません。",
  },
])("詳細の取得は、$reason なら再試行せずエラーを出す", async ({ respond, message }) => {
  const onFetch = vi.fn(respond);
  server.use(http.get("/api/products/:id", onFetch));
  openApp(`/products/${target.id}`);

  await expect(screen.findByText(message)).resolves.toBeInTheDocument();
  expect(onFetch).toHaveBeenCalledTimes(1);
});

it.each([
  { screenName: "一覧", path: "/", api: "/api/products", success: [...PRODUCT_EXAMPLES] },
  {
    screenName: "詳細",
    path: `/products/${target.id}`,
    api: "/api/products/:id",
    success: target,
  },
  {
    screenName: "編集フォーム",
    path: `/products/${target.id}/edit`,
    api: "/api/products/:id",
    success: target,
  },
])("$screenName の取得に失敗しても、再試行ボタンで表示できる", async ({ path, api, success }) => {
  server.use(http.get(api, () => HttpResponse.json({ message: "error" }, { status: 500 })));
  openApp(path);
  const retryButton = await screen.findByRole("button", { name: "再試行" });

  server.use(http.get(api, () => HttpResponse.json(success)));
  await userEvent.click(retryButton);

  await vi.waitFor(() =>
    expect(
      screen.queryByText(target.name) ?? screen.queryByDisplayValue(target.name),
    ).toBeInTheDocument(),
  );
  expect(screen.queryByRole("button", { name: "再試行" })).not.toBeInTheDocument();
});

it("編集中の再取得でサーバーの値が変わっていても、入力中の値を消さない", async () => {
  const { queryClient } = openApp(`/products/${target.id}/edit`);
  const nameInput = await screen.findByLabelText("商品名");
  await userEvent.clear(nameInput);
  await userEvent.type(nameInput, "入力中の商品名");

  const onFetch = vi.fn(() => HttpResponse.json({ ...target, name: "サーバーの新しい値" }));
  server.use(http.get("/api/products/:id", onFetch));
  await queryClient.refetchQueries();
  expect(onFetch).toHaveBeenCalledTimes(1);

  // 取得の完了直後は画面に未反映のため、入力を続けて反映後の値を確かめる
  await userEvent.type(screen.getByLabelText("商品名"), "の続き");
  expect(screen.getByLabelText("商品名")).toHaveValue("入力中の商品名の続き");
});
