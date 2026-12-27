import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ErrorOf, throwIfError } from "@/lib/tanstack-query/throw-if-error";
import type { ProductDto } from "../dto/product";
import type { ProductId } from "../dto/product-id";
import {
  type ProductEditFormValues,
  toUpdateProductRequestDto,
} from "../form-model/product-edit-form";
import { useProductRepository } from "../hooks/product-repository-context";
import type { UpdateProduct } from "../port/update-product";
import { productKeys } from "../query/product-keys";

type UpdateProductInput = { id: ProductId; values: ProductEditFormValues };

export const useUpdateProduct = () => {
  const repository = useProductRepository();
  const queryClient = useQueryClient();
  const {
    mutateAsync: updateProduct,
    isPending: isUpdatingProduct,
    error,
  } = useMutation<ProductDto, ErrorOf<UpdateProduct>, UpdateProductInput>({
    mutationFn: async ({ id, values }) =>
      throwIfError(await repository.updateProduct(id, toUpdateProductRequestDto(values))),
    onSuccess: async (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: productKeys.list() });
      // 編集フォームはキャッシュのDTOを初期値にするため、更新直後の再編集で古い値が出ないよう再取得を待つ
      await queryClient.invalidateQueries({
        queryKey: productKeys.detail(variables.id),
      });
    },
  });

  return { updateProduct, isUpdatingProduct, error };
};
