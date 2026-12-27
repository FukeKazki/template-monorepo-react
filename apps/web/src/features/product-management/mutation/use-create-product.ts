import { useMutation, useQueryClient } from "@tanstack/react-query";
import { TaggedError } from "better-result";
import type { InferResponseType } from "hono/client";
import { apiClient } from "@/lib/hono/client";
import type { CreateProductRequestDto } from "../dto/product";
import { productListQueryOptions } from "../query/product-queries";

export class CreateProductError extends TaggedError("CreateProductError")<{
  cause?: unknown;
}> {}

type CreateProductOutput = InferResponseType<typeof apiClient.products.$post, 201>;

const postProduct = async (input: CreateProductRequestDto) => {
  const res = await apiClient.products.$post({ json: input });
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
  } = useMutation<CreateProductOutput, CreateProductError, CreateProductRequestDto>({
    mutationFn: postProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productListQueryOptions().queryKey });
    },
  });

  return { createProduct, isCreatingProduct, error };
};
