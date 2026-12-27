import type { SubmitEventHandler } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import type { CreateProductError } from "../../error/product-errors";
import type { ProductRegisterFormValues } from "../../form-model/product-register-form";

type ProductRegisterFormPresentationProps = {
  register: UseFormRegister<ProductRegisterFormValues>;
  errors: FieldErrors<ProductRegisterFormValues>;
  createError: CreateProductError | null;
  isCreatingProduct: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
};

export const ProductRegisterFormPresentation = ({
  register,
  errors,
  createError,
  isCreatingProduct,
  onSubmit,
}: ProductRegisterFormPresentationProps) => {
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="product-register-name">商品名</Label>
        <Input id="product-register-name" aria-invalid={!!errors.name} {...register("name")} />
        {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="product-register-price">価格（税込）</Label>
        <Input
          id="product-register-price"
          type="number"
          aria-invalid={!!errors.price}
          {...register("price", { valueAsNumber: true })}
        />
        {errors.price && <p className="text-destructive text-sm">{errors.price.message}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="product-register-image-url">画像URL</Label>
        <Input
          id="product-register-image-url"
          aria-invalid={!!errors.imageUrl}
          {...register("imageUrl")}
        />
        {errors.imageUrl && <p className="text-destructive text-sm">{errors.imageUrl.message}</p>}
      </div>

      {createError && (
        <div role="alert" className="flex flex-col items-start gap-1">
          <p className="text-destructive">{createError.message}</p>
        </div>
      )}

      <Button type="submit" disabled={isCreatingProduct} className="self-start">
        {isCreatingProduct ? "登録中..." : "登録する"}
      </Button>
    </form>
  );
};
