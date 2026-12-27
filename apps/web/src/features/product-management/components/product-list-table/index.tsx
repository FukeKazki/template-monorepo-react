import { Button } from "@/ui/button";
import { DataTable } from "@/ui/data-table";
import { useProductList } from "../../hooks/use-product-list";
import { InvalidProductListError } from "../../port/fetch-product-list";
import { columns } from "./columns";

export const ProductListTable = () => {
  const { data: productList, error, isPending, refetch } = useProductList();

  if (isPending) {
    return <p className="text-muted-foreground text-sm">読み込み中...</p>;
  }

  if (error instanceof InvalidProductListError) {
    return <p className="text-destructive text-sm">商品データの形式が不正なため表示できません。</p>;
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-start gap-2">
        <p className="text-destructive">商品一覧の取得に失敗しました。</p>
        <p className="text-muted-foreground text-sm">{error.message}</p>
        <Button variant="outline" onClick={() => refetch()}>
          再試行
        </Button>
      </div>
    );
  }

  return <DataTable columns={columns} data={productList} />;
};
