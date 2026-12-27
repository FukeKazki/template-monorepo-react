import { useNavigate } from "@tanstack/react-router";
import type { ProductId } from "../../dto/product-id";
import { ProductNotFoundError } from "../../error/product-errors";
import { useDeleteProduct } from "../../mutation/use-delete-product";
import { useProductDetail } from "../../query/use-product-detail";
import { ProductDetailError } from "./error";
import { ProductDetailLoading } from "./loading";
import { ProductDetailPresentation } from "./presentation";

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
    return <ProductDetailLoading />;
  }

  if (error instanceof ProductNotFoundError) {
    return <ProductDetailError error={error} onRetry={() => refetch()} />;
  }

  // 再取得だけが失敗したときは、取得済みのデータを表示し続ける
  if (!productDetail) {
    return <ProductDetailError error={error} onRetry={() => refetch()} />;
  }

  return (
    <ProductDetailPresentation
      productDetail={productDetail}
      deleteError={deleteError}
      isDeletingProduct={isDeletingProduct}
      onDelete={onDelete}
    />
  );
};
