// From the Route & Margin simulation: the reserve van earns the same whatever the carrier charges,
// and the carrier plan loses a pound for every pound added to the quote.
export const reserveLeaves = 640.93;
export const carrierLeaves = (quote: number) => 945.31 - quote;
export const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
