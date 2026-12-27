import { Button } from "@/ui/button";
import { type FetchProductListError, InvalidProductListError } from "../../error/product-errors";

type ProductListTableErrorProps = {
  error: FetchProductListError | InvalidProductListError;
  onRetry: () => void;
};

export const ProductListTableError = ({ error, onRetry }: ProductListTableErrorProps) => {
  if (error instanceof InvalidProductListError) {
    return <p className="text-destructive text-sm">{error.message}</p>;
  }

  return (
    <div role="alert" className="flex flex-col items-start gap-2">
      <p className="text-destructive">{error.message}</p>
      <Button variant="outline" onClick={onRetry}>
        再試行
      </Button>
    </div>
  );
};
