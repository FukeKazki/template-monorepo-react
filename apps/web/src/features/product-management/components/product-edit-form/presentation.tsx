import type { SubmitEventHandler } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Link } from "@tanstack/react-router";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import type { ProductId } from "../../dto/product-id";
import type { UpdateProductError, ProductNotFoundError } from "../../error/product-errors";
import type { ProductEditFormValues } from "../../form-model/product-edit-form";

type ProductEditFormPresentationProps = {
  productId: ProductId;
  register: UseFormRegister<ProductEditFormValues>;
  errors: FieldErrors<ProductEditFormValues>;
  updateError: UpdateProductError | ProductNotFoundError | null;
  isUpdatingProduct: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
};

export const ProductEditFormPresentation = ({
  productId,
  register,
  errors,
  updateError,
  isUpdatingProduct,
  onSubmit,
}: ProductEditFormPresentationProps) => {
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <Link
        to="/products/$productId"
        params={{ productId }}
        className="text-primary text-sm underline-offset-4 hover:underline"
      >
        ← 商品詳細に戻る
      </Link>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="product-edit-name">商品名</Label>
        <Input id="product-edit-name" aria-invalid={!!errors.name} {...register("name")} />
        {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="product-edit-price">価格（税込）</Label>
        <Input
          id="product-edit-price"
          type="number"
          aria-invalid={!!errors.price}
          {...register("price", { valueAsNumber: true })}
        />
        {errors.price && <p className="text-destructive text-sm">{errors.price.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="product-edit-image-url">画像URL</Label>
        <Input
          id="product-edit-image-url"
          aria-invalid={!!errors.imageUrl}
          {...register("imageUrl")}
        />
        {errors.imageUrl && <p className="text-destructive text-sm">{errors.imageUrl.message}</p>}
      </div>

      {updateError && (
        <div role="alert" className="flex flex-col items-start gap-1">
          <p className="text-destructive">{updateError.message}</p>
        </div>
      )}

      <Button type="submit" disabled={isUpdatingProduct} className="self-start">
        {isUpdatingProduct ? "更新中..." : "更新する"}
      </Button>
    </form>
  );
};
