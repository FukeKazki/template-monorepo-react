import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type ErrorOf, throwIfError } from "@/lib/tanstack-query/throw-if-error";
import type { ProductDto } from "../dto/product";
import {
  type ProductRegisterFormValues,
  toCreateProductRequestDto,
} from "../form-model/product-register-form";
import type { CreateProduct } from "../port/create-product";
import { productKeys } from "../query/product-keys";
import { createProduct } from "../repo/create-product";

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending, error } = useMutation<
    ProductDto,
    ErrorOf<CreateProduct>,
    ProductRegisterFormValues
  >({
    mutationFn: async (values) =>
      throwIfError(await createProduct(toCreateProductRequestDto(values))),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.list() });
    },
  });

  return { createProduct: mutateAsync, isCreatingProduct: isPending, error };
};
