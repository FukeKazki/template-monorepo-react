import { Link, useNavigate } from "@tanstack/react-router";
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/ui/alert-dialog";
import { Button } from "@/ui/button";
import type { ProductId } from "../../dto/product-id";
import { useProductDetail } from "../../query/use-product-detail";
import { useDeleteProduct } from "../../mutation/use-delete-product";
import { InvalidProductDetailError } from "../../port/fetch-product-detail";
import { ProductNotFoundError } from "../../port/product-not-found-error";

type ProductDetailProps = {
  productId: ProductId;
};

export const ProductDetail = ({ productId }: ProductDetailProps) => {
  const { data: productDetail, error, isPending, refetch } = useProductDetail(productId);
  const { deleteProduct, isDeletingProduct, error: deleteError } = useDeleteProduct();
  const navigate = useNavigate();

  const onDelete = async () => {
    try {
      await deleteProduct({ id: productId });
      await navigate({ to: "/" });
    } catch {
      // 削除エラーは useDeleteProduct が返す error で表示するため、ここでは握りつぶす
    }
  };

  if (isPending) {
    return <p className="text-muted-foreground text-sm">読み込み中...</p>;
  }

  if (error instanceof ProductNotFoundError) {
    return <p className="text-muted-foreground text-sm">商品が見つかりませんでした。</p>;
  }

  if (error instanceof InvalidProductDetailError) {
    return <p className="text-destructive text-sm">商品データの形式が不正なため表示できません。</p>;
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-2">
        <p className="text-destructive">商品詳細の取得に失敗しました。</p>
        <p className="text-muted-foreground text-sm">{error.message}</p>
        <Button variant="outline" onClick={() => refetch()}>
          再試行
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <Link to="/" className="text-primary text-sm underline-offset-4 hover:underline">
        ← 商品一覧に戻る
      </Link>

      <img
        src={productDetail.imageUrl}
        alt={productDetail.name}
        className="size-48 rounded-lg object-cover"
      />

      <h1 className="text-2xl font-bold">{productDetail.name}</h1>
      <p className="text-muted-foreground text-lg">{productDetail.priceLabel}</p>

      {deleteError && (
        <div role="alert" className="flex flex-col items-start gap-1">
          <p className="text-destructive">商品の削除に失敗しました。</p>
          <p className="text-muted-foreground text-sm">{deleteError.message}</p>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/products/$productId/edit" params={{ productId }} />}
        >
          編集する
        </Button>

        <AlertDialog>
          <AlertDialogTrigger
            render={
              <Button variant="destructive" disabled={isDeletingProduct}>
                {isDeletingProduct ? "削除中..." : "削除する"}
              </Button>
            }
          />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>商品を削除しますか？</AlertDialogTitle>
              <AlertDialogDescription>
                「{productDetail.name}」を削除します。この操作は取り消せません。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogClose render={<Button variant="outline" />}>キャンセル</AlertDialogClose>
              <AlertDialogClose
                render={
                  <Button variant="destructive" onClick={onDelete} disabled={isDeletingProduct} />
                }
              >
                削除する
              </AlertDialogClose>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};
