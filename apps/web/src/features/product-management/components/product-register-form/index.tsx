import { valibotResolver } from "@hookform/resolvers/valibot";
import { useForm } from "react-hook-form";
import {
  ProductRegisterFormSchema,
  type ProductRegisterFormValues,
} from "../../form-model/product-register-form";
import { useCreateProduct } from "../../mutation/use-create-product";
import { ProductRegisterFormPresentation } from "./presentation";

export const ProductRegisterForm = () => {
  const { createProduct, isCreatingProduct, error: createError } = useCreateProduct();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductRegisterFormValues>({
    resolver: valibotResolver(ProductRegisterFormSchema),
    defaultValues: { name: "", price: 0, imageUrl: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createProduct(values);
      reset();
    } catch {
      // 送信エラーは useCreateProduct が返す error で表示するため、ここでは握りつぶす
    }
  });

  return (
    <ProductRegisterFormPresentation
      register={register}
      errors={errors}
      createError={createError}
      isCreatingProduct={isCreatingProduct}
      onSubmit={onSubmit}
    />
  );
};
