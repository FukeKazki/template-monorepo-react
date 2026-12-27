import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ErrorOf, throwIfError } from "@/lib/tanstack-query/throw-if-error";
import type { ProductId } from "../dto/product-id";
import type { DeleteProduct } from "../port/delete-product";
import { productKeys } from "../query/product-keys";
import { deleteProduct } from "../repo/delete-product";

type DeleteProductInput = { id: ProductId };

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending, error } = useMutation<
    undefined,
    ErrorOf<DeleteProduct>,
    DeleteProductInput
  >({
    mutationFn: async ({ id }) => throwIfError(await deleteProduct(id)),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: productKeys.list() });
      queryClient.removeQueries({ queryKey: productKeys.detail(variables.id) });
    },
  });

  return { deleteProduct: mutateAsync, isDeletingProduct: isPending, error };
};
