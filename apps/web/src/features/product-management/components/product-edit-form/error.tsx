import { Button } from "@/ui/button";
import {
  type FetchProductDetailError,
  InvalidProductDetailError,
  ProductNotFoundError,
} from "../../error/product-errors";

type ProductEditFormErrorProps = {
  error: FetchProductDetailError | InvalidProductDetailError | ProductNotFoundError;
  onRetry: () => void;
};

export const ProductEditFormError = ({ error, onRetry }: ProductEditFormErrorProps) => {
  if (error instanceof ProductNotFoundError) {
    return <p className="text-muted-foreground text-sm">{error.message}</p>;
  }

  if (error instanceof InvalidProductDetailError) {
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
