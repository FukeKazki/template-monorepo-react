import type { Preview } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { mswLoader } from "msw-storybook-addon/csf3";
import { ProductRepositoryProvider } from "../src/features/product-management/hooks/product-repository-context";
import { createProductRepository } from "../src/features/product-management/repo";
import { apiClient } from "../src/lib/hono/client";
import { handlers } from "../src/lib/msw/handlers";
import "../src/index.css";

function withQueryClient(Story: React.ComponentType) {
  const queryClient = new QueryClient({
    // retryDelay: クエリ側で再試行を指定していても、エラー表示をすぐ確認できるようにする
    defaultOptions: { queries: { retry: false, retryDelay: 0 } },
  });

  return (
    <QueryClientProvider client={queryClient}>
      <Story />
    </QueryClientProvider>
  );
}

// 通信はMSWが受けるため、本番と同じ実装を渡す
const productRepository = createProductRepository(apiClient);

function withProductRepository(Story: React.ComponentType) {
  return (
    <ProductRepositoryProvider repository={productRepository}>
      <Story />
    </ProductRepositoryProvider>
  );
}

// Link/useNavigate等、@tanstack/react-routerのAPIに依存するコンポーネントをStorybook上で単独描画するための最小限のルーター
function withRouter(Story: React.ComponentType) {
  const rootRoute = createRootRoute({ component: () => <Story /> });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });

  return <RouterProvider router={router} />;
}

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    msw: handlers,
  },
  loaders: [mswLoader()],
  decorators: [withProductRepository, withQueryClient, withRouter],
};

export default preview;
