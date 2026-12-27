import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import "./index.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProductRepositoryProvider } from "./features/product-management/hooks/product-repository-context";
import { createProductRepository } from "./features/product-management/repo";
import { apiClient } from "./lib/hono/client";

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const queryClient = new QueryClient();

// portの実装を組み立てるのはここだけ（Storybookは .storybook/preview.tsx）
const productRepository = createProductRepository(apiClient);

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ProductRepositoryProvider repository={productRepository}>
        <RouterProvider router={router} />
      </ProductRepositoryProvider>
    </QueryClientProvider>
  </StrictMode>,
);
