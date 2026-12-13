import Image from "next/image";
import { publicPath } from "@/lib/paths";

export const editions = {
  churn: "A yellow dumbbell rolling away from rows of violet weights",
  powerbi: "Parcels on a roller conveyor",
  decision: "A polished red ball at a junction in a saffron maze",
  loans: "Two piles of gold coins on opposite ends of a balance",
  planner: "Two routes crossing a miniature city",
};
export type Print = keyof typeof editions;
export function isPrint(value: string): value is Print {
  return Object.hasOwn(editions, value);
}
export function PrintCover({ kind }: { kind: Print }) {
  return (
    <div className={"plate plate-" + kind}>
      <Image
        src={publicPath("/prints/" + kind + ".webp")}
        alt={editions[kind]}
        loading="lazy"
        width={1080}
        height={746}
      />
    </div>
  );
}
