import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TaggedError } from "better-result";
import type { InferResponseType } from "hono/client";
import { apiClient } from "@/lib/hono/client";
import type { ProductId } from "../dto/product-id";
import {
  type ProductEditFormValues,
  toUpdateProductRequestDto,
} from "../form-model/product-edit-form";
import { productKeys } from "../query/product-queries";

export class UpdateProductError extends TaggedError("UpdateProductError")<{
  cause?: unknown;
}> {}

type UpdateProductInput = { id: ProductId; values: ProductEditFormValues };
type UpdateProductOutput = InferResponseType<(typeof apiClient.products)[":id"]["$put"], 200>;

const putProduct = async ({ id, values }: UpdateProductInput) => {
  const res = await apiClient.products[":id"].$put({
    param: { id },
    json: toUpdateProductRequestDto(values),
  });
  if (res.status !== 200) {
    throw new UpdateProductError({ cause: await res.json() });
  }
  return await res.json();
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  const {
    mutateAsync: updateProduct,
    isPending: isUpdatingProduct,
    error,
  } = useMutation<UpdateProductOutput, UpdateProductError, UpdateProductInput>({
    mutationFn: putProduct,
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
