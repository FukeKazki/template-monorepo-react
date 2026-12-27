import type { Meta, StoryObj } from "@storybook/react-vite";
import { delay, http, HttpResponse } from "msw";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import * as v from "valibot";
import { ProductIdSchema } from "../../dto/product-id";
import { PRODUCT_EXAMPLES } from "../../msw/examples";
import { ProductEditForm } from "./index";

const meta = {
  title: "features/ProductManagement/ProductEditForm",
  component: ProductEditForm,
  args: {
    productId: v.parse(ProductIdSchema, PRODUCT_EXAMPLES[0]?.id ?? "1"),
  },
} satisfies Meta<typeof ProductEditForm>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await waitFor(() =>
      expect(canvas.getByLabelText("商品名")).toHaveValue(PRODUCT_EXAMPLES[0]!.name),
    );

    await userEvent.clear(canvas.getByLabelText("商品名"));
    await userEvent.type(canvas.getByLabelText("商品名"), "更新後の商品名");
    await userEvent.click(canvas.getByRole("button", { name: "更新する" }));

    await waitFor(() =>
      expect(canvas.queryByText("商品の更新に失敗しました。")).not.toBeInTheDocument(),
    );
  },
};

export const ValidationError: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await waitFor(() =>
      expect(canvas.getByLabelText("商品名")).toHaveValue(PRODUCT_EXAMPLES[0]!.name),
    );

    await userEvent.clear(canvas.getByLabelText("商品名"));
    await userEvent.clear(canvas.getByLabelText("画像URL"));
    await userEvent.click(canvas.getByRole("button", { name: "更新する" }));

    await expect(canvas.findByText("商品名を入力してください")).resolves.toBeInTheDocument();
    await expect(canvas.findByText("画像URLを入力してください")).resolves.toBeInTheDocument();
  },
};

export const SubmitError: Story = {
  beforeEach({ msw }) {
    msw.use(
      http.put("/api/products/:id", () =>
        HttpResponse.json({ message: "Internal Server Error" }, { status: 500 }),
      ),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await waitFor(() =>
      expect(canvas.getByLabelText("商品名")).toHaveValue(PRODUCT_EXAMPLES[0]!.name),
    );

    await userEvent.click(canvas.getByRole("button", { name: "更新する" }));

    await expect(canvas.findByText("商品の更新に失敗しました。")).resolves.toBeInTheDocument();
  },
};

export const NotFound: Story = {
  args: {
    productId: v.parse(ProductIdSchema, "not-found-id"),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.findByText("商品が見つかりませんでした。")).resolves.toBeInTheDocument();
  },
};

export const InvalidData: Story = {
  beforeEach({ msw }) {
    msw.use(
      http.get("/api/products/:id", ({ params }) => {
        const product = PRODUCT_EXAMPLES.find((product) => product.id === params.id);
        return HttpResponse.json({ ...(product ?? PRODUCT_EXAMPLES[0]!), imageUrl: "invalid-url" });
      }),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.findByText("商品データの形式が不正なため表示できません。"),
    ).resolves.toBeInTheDocument();
  },
};

const onFetchProduct = fn();

// 編集中の再取得でサーバーの値が変わっていても、入力中の値を上書きしない
export const KeepInputOnRefetch: Story = {
  beforeEach({ msw }) {
    onFetchProduct.mockClear();
    msw.use(
      http.get("/api/products/:id", () => {
        onFetchProduct();
        const name = `サーバーの値${onFetchProduct.mock.calls.length}`;
        return HttpResponse.json({ ...PRODUCT_EXAMPLES[0]!, name });
      }),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    const nameInput = await canvas.findByLabelText("商品名");
    await expect(nameInput).toHaveValue("サーバーの値1");
    await userEvent.clear(nameInput);
    await userEvent.type(nameInput, "入力中の商品名");

    // 画面に戻ったときの再取得を起こす。3回目の取得が始まれば、2回目の結果は反映済み
    await waitFor(() => {
      window.dispatchEvent(new Event("visibilitychange"));
      expect(onFetchProduct.mock.calls.length).toBeGreaterThanOrEqual(3);
    });

    await expect(canvas.getByLabelText("商品名")).toHaveValue("入力中の商品名");
  },
};

export const Loading: Story = {
  beforeEach({ msw }) {
    msw.use(
      http.get("/api/products/:id", async () => {
        await delay("infinite");
        return HttpResponse.json(PRODUCT_EXAMPLES[0]!);
      }),
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.findByText("読み込み中...")).resolves.toBeInTheDocument();
  },
};

export const Retry: Story = {
  beforeEach({ msw }) {
    msw.use(
      http.get("/api/products/:id", () =>
        HttpResponse.json({ message: "Internal Server Error" }, { status: 500 }),
      ),
    );
  },
  play: async ({ canvas, msw, userEvent }) => {
    const retryButton = await canvas.findByRole("button", { name: "再試行" });
    await expect(canvas.getByText("商品詳細の取得に失敗しました。")).toBeInTheDocument();

    msw.use(http.get("/api/products/:id", () => HttpResponse.json(PRODUCT_EXAMPLES[0]!)));
    await userEvent.click(retryButton);

    await expect(canvas.findByLabelText("商品名")).resolves.toHaveValue(PRODUCT_EXAMPLES[0]!.name);
  },
};
