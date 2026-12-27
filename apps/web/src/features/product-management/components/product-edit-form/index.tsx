import { valibotResolver } from "@hookform/resolvers/valibot";
import { useForm } from "react-hook-form";
import { useNavigate } from "@tanstack/react-router";
import type { ProductId } from "../../dto/product-id";
import {
  ProductEditFormSchema,
  type ProductEditFormValues,
} from "../../form-model/product-edit-form";
import { useUpdateProduct } from "../../mutation/use-update-product";
import { useProductEditFormValues } from "../../query/use-product-detail";
import { ProductEditFormError } from "./error";
import { ProductEditFormLoading } from "./loading";
import { ProductEditFormPresentation } from "./presentation";

type ProductEditFormProps = {
  productId: ProductId;
};

export const ProductEditForm = ({ productId }: ProductEditFormProps) => {
  const { data: formValues, error, isPending, refetch } = useProductEditFormValues(productId);

  if (isPending) {
    return <ProductEditFormLoading />;
  }

  // 編集中の再取得が失敗しても入力を失わないよう、errorより先に判定してフォームを出し続ける
  if (formValues) {
    return (
      <ProductEditFormFields key={productId} productId={productId} defaultValues={formValues} />
    );
  }

  return <ProductEditFormError error={error} onRetry={() => refetch()} />;
};

type ProductEditFormFieldsProps = {
  productId: ProductId;
  defaultValues: ProductEditFormValues;
};

const ProductEditFormFields = ({ productId, defaultValues }: ProductEditFormFieldsProps) => {
  const { updateProduct, isUpdatingProduct, error: updateError } = useUpdateProduct();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductEditFormValues>({
    resolver: valibotResolver(ProductEditFormSchema),
    defaultValues,
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateProduct({ id: productId, values });
      await navigate({ to: "/products/$productId", params: { productId } });
    } catch {
      // 送信エラーは useUpdateProduct が返す error で表示するため、ここでは握りつぶす
    }
  });

  return (
    <ProductEditFormPresentation
      productId={productId}
      register={register}
      errors={errors}
      updateError={updateError}
      isUpdatingProduct={isUpdatingProduct}
      onSubmit={onSubmit}
    />
  );
};
