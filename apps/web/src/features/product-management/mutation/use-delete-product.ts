import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TaggedError } from "better-result";
import { apiClient } from "@/lib/hono/client";
import type { ProductId } from "../dto/product-id";
import { productDetailQueryOptions, productListQueryOptions } from "../query/product-queries";

export class DeleteProductError extends TaggedError("DeleteProductError")<{
  cause?: unknown;
}> {}

type DeleteProductInput = { id: ProductId };

const deleteProduct = async ({ id }: DeleteProductInput) => {
  const res = await apiClient.products[":id"].$delete({ param: { id } });
  if (res.status !== 204) {
    throw new DeleteProductError({ cause: await res.json() });
  }
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  const {
    mutateAsync: deleteProduct_,
    isPending: isDeletingProduct,
    error,
  } = useMutation<void, DeleteProductError, DeleteProductInput>({
    mutationFn: deleteProduct,
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: productListQueryOptions().queryKey });
      queryClient.removeQueries({ queryKey: productDetailQueryOptions(variables.id).queryKey });
    },
  });

  return { deleteProduct: deleteProduct_, isDeletingProduct, error };
};
