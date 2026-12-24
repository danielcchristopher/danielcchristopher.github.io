// A piano without recordings: every string is a row of overtones that die at their own speed.
const strings = new Map<number, AudioBuffer>();
let out: GainNode | undefined;

/** One struck string, for three neighbouring notes. The overtones run slightly sharp, as steel does. */
function string(ctx: BaseAudioContext, note: number) {
  const known = strings.get(note);
  if (known) return known;
  const rate = 24000, // enough for overtones up to 9000, and half the memory
    pitch = 440 * 2 ** ((note - 69) / 12),
    seconds = Math.min(4.5, Math.max(1.1, 6.2 - note / 20)),
    buffer = ctx.createBuffer(1, Math.ceil(rate * seconds), rate),
    wave = buffer.getChannelData(0),
    stiff = 0.0002 * 2 ** ((note - 48) / 11);
  for (let n = 1; n <= 18; n++) {
    const f = n * pitch * Math.sqrt((1 + stiff * n * n) / (1 + stiff));
    if (f > 9000) break;
    // the hammer lands an eighth of the way along, so every eighth overtone is missing
    const loud = (Math.abs(Math.sin((Math.PI * n) / 8.2)) * Math.exp(-n * (0.1 + (note - 21) / 260))) / n ** 0.75,
      quick = Math.exp(-(1.6 + 0.55 * n + pitch / 330) / rate),
      slow = Math.exp(-(0.45 + 0.16 * n + pitch / 1500) / rate),
      turn = (2 * Math.PI * f) / rate,
      cos = Math.cos(turn),
      sin = Math.sin(turn);
    let re = 0,
      im = 1,
      first = loud * 0.72,
      after = loud * 0.28;
    for (let i = 0; i < wave.length; i++) {
      wave[i] += re * (first + after);
      [re, im] = [re * cos + im * sin, im * cos - re * sin];
      first *= quick;
      after *= slow;
    }
  }
  // the knock of the hammer, a soft start and an end without a click
  const knock = rate * 0.018,
    start = rate * 0.0025,
    end = rate * 0.12;
  let dull = 0,
    peak = 0;
  for (let i = 0; i < wave.length; i++) {
    if (i < knock) wave[i] += (dull += (Math.random() * 2 - 1 - dull) * 0.12) * 0.16 * (1 - i / knock);
    wave[i] *= Math.min(1, i / start, (wave.length - i) / end);
    peak = Math.max(peak, Math.abs(wave[i]));
  }
  for (let i = 0; i < wave.length; i++) wave[i] /= peak;
  strings.set(note, buffer);
  return buffer;
}

/** The room around it, and a ceiling so that a handful of notes never crackles. */
function room(ctx: BaseAudioContext) {
  const volume = ctx.createGain(),
    ceiling = ctx.createDynamicsCompressor(),
    echo = ctx.createConvolver(),
    wet = ctx.createGain(),
    tail = ctx.createBuffer(2, ctx.sampleRate * 1.5, ctx.sampleRate);
  for (const side of [0, 1]) {
    const wave = tail.getChannelData(side);
    let dull = 0;
    for (let i = 0; i < wave.length; i++) wave[i] = (dull += (Math.random() * 2 - 1 - dull) * 0.3) * (1 - i / wave.length) ** 3.2;
  }
  echo.buffer = tail;
  volume.gain.value = 0.44;
  wet.gain.value = 0.34;
  ceiling.threshold.value = -14;
  ceiling.ratio.value = 9;
  ceiling.attack.value = 0.002;
  volume.connect(ceiling);
  volume.connect(echo).connect(wet).connect(ceiling);
  ceiling.connect(ctx.destination);
  return volume;
}

/** Strikes a key, now or at a moment to come. */
export function strike(ctx: BaseAudioContext, note: number, loud = 0.7, when = ctx.currentTime) {
  out ??= room(ctx);
  const root = 21 + Math.round((note - 21) / 3) * 3,
    voice = ctx.createBufferSource(),
    touch = ctx.createBiquadFilter(),
    gain = ctx.createGain(),
    side = ctx.createStereoPanner();
  voice.buffer = string(ctx, root);
  voice.playbackRate.value = 2 ** ((note - root) / 12);
  // a harder touch is brighter as well as louder
  touch.type = "lowpass";
  touch.frequency.value = 900 + loud * 6000 + note * 25;
  gain.gain.value = loud * (1.15 - (note - 21) / 200);
  side.pan.value = (note - 64) / 90;
  voice.connect(touch).connect(gain).connect(side).connect(out);
  voice.start(when);
}

/** Builds the strings ahead of time, one per idle moment, so that the first press does not wait. */
export function tuneUp(ctx: BaseAudioContext) {
  const roots = Array.from({ length: 30 }, (_, i) => 21 + i * 3).sort((a, b) => Math.abs(a - 64) - Math.abs(b - 64));
  const next = () => {
    const note = roots.shift();
    if (note === undefined) return;
    string(ctx, note);
    setTimeout(next, 30);
  };
  next();
}

/** Lets go of everything at once. */
export function hush(ctx: BaseAudioContext) {
  const old = out;
  out = undefined;
  if (!old) return;
  old.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
  setTimeout(() => old.disconnect(), 600);
}
