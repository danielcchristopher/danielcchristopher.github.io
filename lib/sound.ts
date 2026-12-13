import { publicPath } from "./paths";
const cues = [
  "identity",
  "open",
  "touch",
  "close",
  "paper",
  "glass",
  "flight",
  "shift",
  "filter",
  "confirm",
  "turn",
  "back",
  "next",
] as const;
type Cue = (typeof cues)[number];
let context: AudioContext | undefined;
let enabled = false;
let master: GainNode | undefined;
let mix = 0.75,
  generation = 0,
  last = -1000;
const silk = new Set<Cue>(["identity", "open", "shift", "paper", "confirm"]);
const bank = new Map<Cue, Promise<AudioBuffer>>();
const active = new Map<AudioBufferSourceNode, GainNode>();
function wake() {
  if (!enabled || !window.AudioContext) return;
  if (!context) {
    context = new AudioContext({ latencyHint: "interactive" });
    master = context.createGain();
    master.gain.value = mix;
    master.connect(context.destination);
  }
  if (context.state === "suspended") void context.resume().catch(() => {});
  return context;
}
function load(c: Cue) {
  const ctx = wake();
  if (!ctx) return;
  let promise = bank.get(c);
  if (!promise) {
    promise = fetch(
      publicPath((silk.has(c) ? "/sound/silk/" : "/sound/") + c + ".mp3"),
    )
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b));
    bank.set(c, promise);
    void promise.catch(() => bank.delete(c));
  }
  return promise;
}
export function level(value: number) {
  mix = Math.max(0, Math.min(1, value));
  if (master && context)
    master.gain.setTargetAtTime(mix, context.currentTime, 0.01);
}
function release(stop: boolean) {
  const now = context?.currentTime ?? 0;
  active.forEach((gain, src) => {
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, stop ? 0.003 : 0.026);
    src.stop(now + (stop ? 0.014 : 0.112));
  });
  active.clear();
}
export function silence() {
  generation++;
  release(true);
}
export function listen(on: boolean, audition = false) {
  enabled = on;
  if (!on) {
    silence();
    return;
  }
  if (audition) play("identity");
  // Prepare the short interaction cues only after opting in.
  if (audition || context) silk.forEach((c) => load(c));
}
export function play(c: Cue) {
  const started = performance.now();
  if (
    !enabled ||
    document.hidden ||
    (started - last < 77 &&
      c !== "identity" &&
      c !== "confirm" &&
      c !== "close")
  )
    return;
  last = started;
  const ticket = ++generation;
  try {
    const ctx = wake();
    if (!ctx) return;
    void load(c)
      ?.then((buffer) => {
        if (
          !enabled ||
          document.hidden ||
          ticket !== generation ||
          !master ||
          performance.now() - started > 650
        )
          return;
        release(false);
        const voice = ctx.createBufferSource(),
          gain = ctx.createGain();
        voice.buffer = buffer;
        voice.connect(gain).connect(master);
        active.set(voice, gain);
        voice.onended = () => {
          active.delete(voice);
          voice.disconnect();
          gain.disconnect();
        };
        voice.start();
        window.dispatchEvent(
          new CustomEvent("portfolio:cue", {
            detail: { name: c, volume: mix },
          }),
        );
      })
      .catch(() => {});
  } catch {
    /* Audio is optional. */
  }
}
export function cueFor(control: Element): Cue {
  if (control.matches("#inspect")) return "paper";
  if (control.matches(".seal") && control.closest('[data-packed="true"]'))
    return "open";
  const cue = control.closest<HTMLElement>("[data-cue]")?.dataset.cue;
  if (cues.includes(cue as Cue)) return cue as Cue;
  if (control.matches(".quick-head button,details[open] summary"))
    return "close";
  if (control.matches(".theme-switch,.tilt,.sculpt")) return "turn";
  if (
    control.matches(".finder,.burger,summary") ||
    control.closest(
      ".project-tile,.scene,.story,.next-case,.matches,.strip,.sleeve-controls a,.archive-glimpse,.chapter-leaf a",
    )
  )
    return "open";
  if (control.closest(".planning-choices,.stops")) return "shift";
  if (
    control.closest(".artwork-options,.dial,.project-filters,.switcher") ||
    control.matches("[aria-pressed],.project-search-trigger")
  )
    return "filter";
  return "touch";
}
export function prime(control: Element) {
  if (!enabled) return;
  try {
    load(cueFor(control));
  } catch {}
}
