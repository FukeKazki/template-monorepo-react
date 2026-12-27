import { createContext, type ReactNode, useContext } from "react";
import type { ProductRepository } from "../port/product-repository";

const ProductRepositoryContext = createContext<ProductRepository | null>(null);

type ProductRepositoryProviderProps = {
  repository: ProductRepository;
  children: ReactNode;
};

export const ProductRepositoryProvider = ({
  repository,
  children,
}: ProductRepositoryProviderProps) => (
  <ProductRepositoryContext value={repository}>{children}</ProductRepositoryContext>
);

export const useProductRepository = (): ProductRepository => {
  const repository = useContext(ProductRepositoryContext);
  if (!repository) {
    throw new Error("ProductRepositoryProvider の内側で使ってください");
  }
  return repository;
};
