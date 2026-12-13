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

// Only the continuous run of purchase months with eligible deliveries.
export const deliveryMonths = monthTrend.filter(
  ([month, , , eligible]) => month >= "2017-01" && eligible > 0,
);
export const deliveryRates = deliveryMonths.map(
  ([, , late, eligible]) => late / eligible,
);
