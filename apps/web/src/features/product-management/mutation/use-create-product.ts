import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TaggedError } from "better-result";
import type { InferResponseType } from "hono/client";
import { apiClient } from "@/lib/hono/client";
import {
  type ProductRegisterFormValues,
  toCreateProductRequestDto,
} from "../form-model/product-register-form";
import { productKeys } from "../query/product-queries";

export class CreateProductError extends TaggedError("CreateProductError")<{
  cause?: unknown;
}> {}

type CreateProductOutput = InferResponseType<typeof apiClient.products.$post, 201>;

const postProduct = async (values: ProductRegisterFormValues) => {
  const res = await apiClient.products.$post({ json: toCreateProductRequestDto(values) });
  if (res.status !== 201) {
    throw new CreateProductError({ cause: await res.json() });
  }
  return await res.json();
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  const {
    mutateAsync: createProduct,
    isPending: isCreatingProduct,
    error,
  } = useMutation<CreateProductOutput, CreateProductError, ProductRegisterFormValues>({
    mutationFn: postProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.list() });
    },
  });

  return { createProduct, isCreatingProduct, error };
};
