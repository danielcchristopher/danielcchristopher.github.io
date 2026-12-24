import type { CSSProperties } from "react";

// The eight tables of the cleaned workbook, as parcels. The area of each is its number of rows.
export const tables = [
  ["Order items", 110929],
  ["Customers", 99441],
  ["Orders", 98582],
  ["Reviews", 97334],
  ["Locations", 50000],
  ["Products", 32341],
  ["Sellers", 3095],
  ["Translations", 73],
] as const;
const largest = tables[0][1];

export function Parcels({ picked }: { picked: string }) {
  return (
    <div className="parcels">
      {tables.map(([name, rows]) => (
        <div key={name} data-picked={name === picked}>
          <i style={{ "--side": Math.sqrt(rows / largest) } as CSSProperties} />
          <span>{name}</span>
          <b>{rows.toLocaleString("en-GB")}</b>
        </div>
      ))}
    </div>
  );
}
