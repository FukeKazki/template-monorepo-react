import { valibotResolver } from "@hookform/resolvers/valibot";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import type { ProductId } from "../../dto/product-id";
import {
  ProductEditFormSchema,
  type ProductEditFormValues,
} from "../../form-model/product-edit-form";
import { useProductEditFormValues } from "../../hooks/use-product-detail";
import { useUpdateProduct } from "../../mutation/use-update-product";
import { InvalidProductDetailError } from "../../port/fetch-product-detail";
import { ProductNotFoundError } from "../../port/product-not-found-error";

type ProductEditFormProps = {
  productId: ProductId;
};

export const ProductEditForm = ({ productId }: ProductEditFormProps) => {
  const { data: formValues, error, isPending, refetch } = useProductEditFormValues(productId);

  if (isPending) {
    return <p className="text-muted-foreground text-sm">読み込み中...</p>;
  }

  // 編集中の再取得が失敗しても入力を失わないよう、errorより先に判定してフォームを出し続ける
  if (formValues) {
    return (
      <ProductEditFormFields key={productId} productId={productId} defaultValues={formValues} />
    );
  }

  if (error instanceof ProductNotFoundError) {
    return <p className="text-muted-foreground text-sm">商品が見つかりませんでした。</p>;
  }

  if (error instanceof InvalidProductDetailError) {
    return <p className="text-destructive text-sm">商品データの形式が不正なため表示できません。</p>;
  }

  return (
    <div role="alert" className="flex flex-col items-start gap-2">
      <p className="text-destructive">商品詳細の取得に失敗しました。</p>
      <p className="text-muted-foreground text-sm">{error.message}</p>
      <Button variant="outline" onClick={() => refetch()}>
        再試行
      </Button>
    </div>
  );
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
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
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
        <Label htmlFor="product-edit-price">価格</Label>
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
          <p className="text-destructive">商品の更新に失敗しました。</p>
          <p className="text-muted-foreground text-sm">{updateError.message}</p>
        </div>
      )}

      <Button type="submit" disabled={isUpdatingProduct} className="self-start">
        {isUpdatingProduct ? "更新中..." : "更新する"}
      </Button>
    </form>
  );
};
