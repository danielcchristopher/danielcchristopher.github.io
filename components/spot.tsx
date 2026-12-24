import { publicPath } from "@/lib/paths";

// A place in the layout for one 3D object. The still picture stands in until
// the stage draws the real one, or if this device cannot.
export function Spot({
  shape,
  // The chart is much wider than it is tall, and faces forward.
  span = shape === "orders" ? [9.7, 4.4] : undefined,
  turn = shape === "orders" ? -0.06 : -0.5,
  act = 0,
  light = 1,
  pick,
  roll = false,
  resting = false,
  first = false,
  sizes = "(max-width: 860px) 100vw, 50vw",
}: {
  shape: string;
  // Units of the object, across and down, that must fit in the space.
  span?: [number, number];
  turn?: number;
  act?: number;
  light?: number;
  // Singles out one column of the order chart.
  pick?: number;
  // Wheels follow the scroll.
  roll?: boolean;
  // Stays a picture until someone points at it.
  resting?: boolean;
  first?: boolean;
  sizes?: string;
}) {
  return (
    <div
      className="spot"
      data-shape={shape}
      data-span={span?.join()}
      data-turn={turn}
      data-act={act}
      data-light={light}
      data-pick={pick}
      data-roll={roll || undefined}
      data-resting={resting || undefined}
    >
      <picture>
        <source
          type="image/avif"
          srcSet={`${publicPath(`/objects/${shape}-450.avif`)} 450w, ${publicPath(`/objects/${shape}.avif`)} 900w`}
          sizes={sizes}
        />
        <img
          src={publicPath(`/objects/${shape}.webp`)}
          alt=""
          width={900}
          height={900}
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : undefined}
        />
      </picture>
    </div>
  );
}
