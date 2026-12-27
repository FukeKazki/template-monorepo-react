import type { Meta, StoryObj } from "@storybook/react-vite";
import { delay, http, HttpResponse } from "msw";
import { expect, userEvent, waitFor, within } from "storybook/test";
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
    await userEvent.clear(canvas.getByLabelText("価格（税込）"));
    await userEvent.type(canvas.getByLabelText("価格（税込）"), "1.5");
    await userEvent.clear(canvas.getByLabelText("画像URL"));
    await userEvent.click(canvas.getByRole("button", { name: "更新する" }));

    await expect(canvas.findByText("商品名を入力してください")).resolves.toBeInTheDocument();
    await expect(canvas.findByText("価格は整数で入力してください")).resolves.toBeInTheDocument();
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

export const FetchError: Story = {
  beforeEach({ msw }) {
    msw.use(
      http.get("/api/products/:id", () =>
        HttpResponse.json({ message: "Internal Server Error" }, { status: 500 }),
      ),
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.findByText("商品詳細の取得に失敗しました。")).resolves.toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "再試行" })).toBeVisible();
  },
};
