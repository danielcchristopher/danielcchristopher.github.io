import type { Job } from "@/lib/jobs";
import { publicPath } from "@/lib/paths";
import { GymClip } from "./gym-clip";

/** The screen the visitor came in through. It cuts to whatever they are reading about, and back again at the end. */
export function Monitor({ kind, proofs }: Pick<Job, "kind" | "proofs">) {
  const own = `/control-room/${kind}.webp`;
  return (
    <div className="monitor" data-pick="0">
      <div>
        {[own, ...proofs.map(({ picture, clip }) => (clip ? null : picture ? `/covers/small/${picture}.webp` : own))].map((src, i) =>
          src ? (
            // eslint-disable-next-line @next/next/no-img-element -- already the size it is shown at
            <img key={i} data-shot={i} src={publicPath(src)} alt="" loading="lazy" />
          ) : (
            <div key={i} data-shot={i}>
              <GymClip name={proofs[i - 1].clip!} />
            </div>
          ),
        )}
      </div>
    </div>
  );
}
