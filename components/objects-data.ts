import * as T from "three";
import { columnAt } from "@/lib/order-columns";
import { monthTrend } from "@/lib/olist-reconstruction-data";
import { add, gold, pearl, type Build } from "./object-kit";
import { tower } from "./objects-tower";

const { max, min } = Math;

// One column for every month, as tall as its orders. The gold cap is the late share.
const orders: Build = ({ root, box }) => {
  const most = max(...monthTrend.map(([, count]) => count)),
    floor = -1.55;
  const columns = monthTrend.map(([, count, late], i) => {
    const column = add(root, new T.Group(), columnAt(i), floor);
    const tall = (n: number) => max(0.012, (n / most) * 3);
    const onTime = tall(count - late);
    box(column, 0.29, onTime, 0.62, min(0.03, onTime / 2.2), pearl, 0, onTime / 2, 0, 0.55);
    if (late > 20) box(column, 0.29, tall(late), 0.62, min(0.03, tall(late) / 2.2), gold, 0, onTime + 0.012 + tall(late) / 2, 0, 0.3);
    return column;
  });
  return (p, x, y, act, pick) => {
    columns.forEach((column, i) => {
      column.position.z = 0.75 * max(0, 1 - Math.abs(i - pick));
    });
  };
};

export const data: Record<string, Build> = { orders, tower };
