/**
 * Watches how long the pictures of a moving scene take, and answers how sharp they may be.
 * Where fewer pixels bring no more speed, something else sets the pace, such as a phone that saves power, so they come back.
 */
export function pacer(sharpest: number) {
  const times: number[] = [];
  let before = 0,
    sharper = sharpest,
    settled = false;
  const state = { ratio: sharpest, weak: false };
  /** Takes the seconds since the last picture. */
  return (seconds: number) => {
    // A tab that was away for a while says nothing about speed.
    if (seconds > 0.4) return state;
    if (times.push(seconds) < 40) return state;
    // Three pictures in four have to be in time, so stutter at every second one shows. The odd slow one, because something was being built, does not count.
    const usual = times.sort((a, b) => a - b)[30];
    times.length = 0;
    if (usual < 0.026 || settled) return state;
    if (before && usual > before * 0.85) {
      settled = true;
      // Fewer than fourteen pictures a second, sharp or not: the scene is too much for this device.
      if (usual > 0.07) state.weak = true;
      else state.ratio = sharper;
    } else if (state.ratio > 0.8) {
      before = usual;
      sharper = state.ratio;
      state.ratio *= 0.7;
    } else {
      settled = true;
      state.weak = usual > 0.07;
    }
    return state;
  };
}
