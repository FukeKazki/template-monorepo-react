import { useProductList } from "../../query/use-product-list";
import { ProductListTableError } from "./error";
import { ProductListTableLoading } from "./loading";
import { ProductListTablePresentation } from "./presentation";

export const ProductListTable = () => {
  const { data: productList, error, isPending, refetch } = useProductList();

  if (isPending) {
    return <ProductListTableLoading />;
  }

  // 再取得だけが失敗したときは、取得済みのデータを表示し続ける
  if (!productList) {
    return <ProductListTableError error={error} onRetry={() => refetch()} />;
  }

  return <ProductListTablePresentation productList={productList} />;
};
