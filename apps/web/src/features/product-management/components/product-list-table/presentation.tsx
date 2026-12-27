import { DataTable } from "@/ui/data-table";
import type { ProductListItem } from "../../read-model/product-list";
import { columns } from "./columns";

type ProductListTablePresentationProps = {
  productList: ProductListItem[];
};

export const ProductListTablePresentation = ({
  productList,
}: ProductListTablePresentationProps) => <DataTable columns={columns} data={productList} />;
