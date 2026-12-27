import { Link } from "@tanstack/react-router";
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
import type { DeleteProductError, ProductNotFoundError } from "../../error/product-errors";
import type { ProductDetail } from "../../read-model/product-detail";

type ProductDetailPresentationProps = {
  productDetail: ProductDetail;
  deleteError: DeleteProductError | ProductNotFoundError | null;
  isDeletingProduct: boolean;
  onDelete: () => void;
};

export const ProductDetailPresentation = ({
  productDetail,
  deleteError,
  isDeletingProduct,
  onDelete,
}: ProductDetailPresentationProps) => {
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
          <p className="text-destructive">{deleteError.message}</p>
        </div>
      )}

      <div className="flex gap-2">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/products/$productId/edit" params={{ productId: productDetail.id }} />}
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
