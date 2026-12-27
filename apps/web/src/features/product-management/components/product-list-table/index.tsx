import { Button } from "@/ui/button";
import { DataTable } from "@/ui/data-table";
import { useProductList } from "../../query/use-product-list";
import { InvalidProductListError } from "../../port/fetch-product-list";
import { columns } from "./columns";

export const ProductListTable = () => {
  const { data: productList, error, isPending, refetch } = useProductList();

  if (isPending) {
    return <p className="text-muted-foreground text-sm">読み込み中...</p>;
  }

  // 再取得だけが失敗したときは、取得済みのデータを表示し続ける
  if (!productList) {
    return error instanceof InvalidProductListError ? (
      <p className="text-destructive text-sm">{error.message}</p>
    ) : (
      <div role="alert" className="flex flex-col items-start gap-2">
        <p className="text-destructive">{error.message}</p>
        <Button variant="outline" onClick={() => refetch()}>
          再試行
        </Button>
      </div>
    );
  }

  return <DataTable columns={columns} data={productList} />;
};
