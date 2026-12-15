export type CategoryOrderRow = {
  id: number;
  title: string;
  sku?: string | null;
  photo?: number;
};
export type CategoryOrderState = {
  rows: CategoryOrderRow[];
  revision: string;
};
