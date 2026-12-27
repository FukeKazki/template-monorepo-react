import { valibotResolver } from "@hookform/resolvers/valibot";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { isValiError } from "valibot";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Label } from "@/ui/label";
import type { ProductDto, UpdateProductRequestDto } from "../../dto/product";
import type { ProductId } from "../../dto/product-id";
import { productDetailQueryOptions } from "../../hooks/use-product-detail";
import { useUpdateProduct } from "../../mutation/use-update-product";
import { ProductNotFoundError } from "../../query/product-queries";
import {
  ProductEditFormSchema,
  type ProductEditFormValues,
  toProductEditFormValues,
} from "./schema";

type ProductEditFormProps = {
  productId: ProductId;
};

export const ProductEditForm = ({ productId }: ProductEditFormProps) => {
  // 編集の初期値は表示用のReadModelではなくDTOから作るため、selectを通さない
  const {
    data: product,
    error,
    isPending,
    refetch,
  } = useQuery(productDetailQueryOptions(productId));

  if (isPending) {
    return <p className="text-muted-foreground text-sm">読み込み中...</p>;
  }

  // 編集中の再取得が失敗しても入力を失わないよう、errorより先に判定してフォームを出し続ける
  if (product) {
    return <ProductEditFormFields key={product.id} product={product} />;
  }

  if (error instanceof ProductNotFoundError) {
    return <p className="text-muted-foreground text-sm">商品が見つかりませんでした。</p>;
  }

  if (isValiError(error)) {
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
  product: ProductDto;
};

const ProductEditFormFields = ({ product }: ProductEditFormFieldsProps) => {
  const productId = product.id;
  const { updateProduct, isUpdatingProduct, error: updateError } = useUpdateProduct();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductEditFormValues, unknown, UpdateProductRequestDto>({
    resolver: valibotResolver(ProductEditFormSchema),
    defaultValues: toProductEditFormValues(product),
  });

  const onSubmit = handleSubmit(async (request) => {
    try {
      await updateProduct({ id: productId, ...request });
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
