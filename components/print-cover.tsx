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
// Each trace is an illustration of the method, not a plot of observations.
const trace: Record<Print, string> = {
  churn:
    "M6 48H34V25H75M34 48V72H75M75 25V12H112M75 25V38H112M75 72V59H112M75 72V85H112",
  loans:
    "M60 13V76M39 84H81M8 40L112 17M22 37L8 65H36L22 37M98 20L84 48H112L98 20",
  planner: "M8 77H39V56H77V20H110M8 20H55V40H97V77H110",
  powerbi:
    "M8 73H112M20 57H42V35H20ZM48 57H68V21H48ZM74 57H100V40H74ZM14 84H28M46 84H60M78 84H92",
  decision:
    "M12 77H110M12 56C54 56 47 14 107 14M12 56H107M12 56C64 56 59 34 107 34",
};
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
      <svg className="method-trace" viewBox="0 0 120 96" aria-hidden="true">
        <path pathLength="1" d={trace[kind]} />
      </svg>
    </div>
  );
}
