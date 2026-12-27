import type { Meta, StoryObj } from "@storybook/react-vite";
import { delay, http, HttpResponse } from "msw";
import { expect, within } from "storybook/test";
import { PRODUCT_EXAMPLES } from "../../msw/examples";
import { ProductListTable } from "./index";

const meta = {
  title: "features/ProductManagement/ProductListTable",
  component: ProductListTable,
} satisfies Meta<typeof ProductListTable>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    for (const product of PRODUCT_EXAMPLES) {
      await expect(canvas.findByText(product.name)).resolves.toBeInTheDocument();
    }
  },
};

export const Loading: Story = {
  beforeEach({ msw }) {
    msw.use(
      http.get("/api/products", async () => {
        await delay("infinite");
        return HttpResponse.json(PRODUCT_EXAMPLES);
      }),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.findByText("読み込み中...")).resolves.toBeInTheDocument();
  },
};

export const Empty: Story = {
  beforeEach({ msw }) {
    msw.use(http.get("/api/products", () => HttpResponse.json([])));
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.findByText("データがありません")).resolves.toBeInTheDocument();
  },
};

export const InvalidData: Story = {
  beforeEach({ msw }) {
    msw.use(
      http.get("/api/products", () =>
        HttpResponse.json([
          ...PRODUCT_EXAMPLES,
          { ...PRODUCT_EXAMPLES[0]!, imageUrl: "invalid-url" },
        ]),
      ),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(
      canvas.findByText("商品データの形式が不正なため表示できません。"),
    ).resolves.toBeInTheDocument();
  },
};

export const FetchError: Story = {
  beforeEach({ msw }) {
    msw.use(
      http.get("/api/products", () =>
        HttpResponse.json({ message: "Internal Server Error" }, { status: 500 }),
      ),
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await expect(canvas.findByText("商品一覧の取得に失敗しました。")).resolves.toBeInTheDocument();
  },
};

export const Retry: Story = {
  beforeEach({ msw }) {
    msw.use(
      http.get("/api/products", () =>
        HttpResponse.json({ message: "Internal Server Error" }, { status: 500 }),
      ),
    );
  },
  play: async ({ canvas, msw, userEvent }) => {
    const retryButton = await canvas.findByRole("button", { name: "再試行" });
    await expect(canvas.getByText("商品一覧の取得に失敗しました。")).toBeInTheDocument();

    msw.use(http.get("/api/products", () => HttpResponse.json(PRODUCT_EXAMPLES)));
    await userEvent.click(retryButton);

    await expect(canvas.findByText(PRODUCT_EXAMPLES[0]!.name)).resolves.toBeInTheDocument();
  },
};
