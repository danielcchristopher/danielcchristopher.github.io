import { monthTrend } from "@/lib/olist-reconstruction-data";

const march = monthTrend.find(([month]) => month === "2018-03");
const [, , late, eligible] = march ?? [];
const percent = new Intl.NumberFormat("en-GB", {
  style: "percent",
  maximumFractionDigits: 1,
});

export const march2018Deliveries =
  late === undefined || !eligible ? null : { late, eligible };

export function formatDeliveryRate(rate: number) {
  return percent.format(rate);
}
