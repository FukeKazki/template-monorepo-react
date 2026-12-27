import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ErrorOf, throwIfError } from "@/lib/tanstack-query/throw-if-error";
import type { ProductDto } from "../dto/product";
import {
  type ProductRegisterFormValues,
  toCreateProductRequestDto,
} from "../form-model/product-register-form";
import { useProductRepository } from "../hooks/product-repository-context";
import type { CreateProduct } from "../port/create-product";
import { productKeys } from "../query/product-keys";

export const useCreateProduct = () => {
  const repository = useProductRepository();
  const queryClient = useQueryClient();
  const {
    mutateAsync: createProduct,
    isPending: isCreatingProduct,
    error,
  } = useMutation<ProductDto, ErrorOf<CreateProduct>, ProductRegisterFormValues>({
    mutationFn: async (values) =>
      throwIfError(await repository.createProduct(toCreateProductRequestDto(values))),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.list() });
    },
  });

  return { createProduct, isCreatingProduct, error };
};
