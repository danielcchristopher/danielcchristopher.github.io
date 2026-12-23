import { monthTrend } from "./olist-reconstruction-data";

export const columnStep = 0.4;
// Units across the order chart, with a little air at each side.
export const chartSpan = monthTrend.length * columnStep + 0.2;
export const columnAt = (month: number) =>
  (month - (monthTrend.length - 1) / 2) * columnStep;

// The delivery case is shown as its own data. Every other project has an object.
export const shapeFor = (id: string) => (id === "olist" ? "orders" : id);
