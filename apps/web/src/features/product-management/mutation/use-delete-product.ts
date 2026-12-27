import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ErrorOf, throwIfError } from "@/lib/tanstack-query/throw-if-error";
import type { ProductId } from "../dto/product-id";
import { useProductRepository } from "../hooks/product-repository-context";
import type { DeleteProduct } from "../port/delete-product";
import { productKeys } from "../query/product-keys";

type DeleteProductInput = { id: ProductId };

export const useDeleteProduct = () => {
  const repository = useProductRepository();
  const queryClient = useQueryClient();
  const {
    mutateAsync: deleteProduct,
    isPending: isDeletingProduct,
    error,
  } = useMutation<undefined, ErrorOf<DeleteProduct>, DeleteProductInput>({
    mutationFn: async ({ id }) => throwIfError(await repository.deleteProduct(id)),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: productKeys.list() });
      queryClient.removeQueries({ queryKey: productKeys.detail(variables.id) });
    },
  });

  return { deleteProduct, isDeletingProduct, error };
};
