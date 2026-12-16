const recipes = [
  ["Click", "Controls", 920, .075, [1], .24],
  ["Tap", "Controls", 570, .105, [1], .16],
  ["Toggle on", "Controls", 510, .16, [1, 1.5], .03],
  ["Toggle off", "Controls", 680, .16, [1, .67], .03],
  ["Open", "Navigation", 410, .24, [1, 1.25, 1.5], .02],
  ["Close", "Navigation", 615, .21, [1, .8, .67], .02],
  ["Slide", "Navigation", 470, .23, [1, .82], .49],
  ["Success", "Feedback", 510, .34, [1, 1.25, 1.5], .01],
  ["Error", "Feedback", 235, .29, [1, .79], .1],
  ["Warning", "Feedback", 420, .36, [1, 1, 1.12], .06],
  ["Message", "Alerts", 610, .34, [1, 1.67], .01],
  ["Reminder", "Alerts", 520, .46, [1, 1.5, 1.25], .01],
  ["Complete", "Milestones", 410, .46, [1, 1.25, 1.5, 2], .01],
  ["Reward", "Milestones", 625, .48, [1, 1.33, 1.67, 2], .02],
] as const;

const textures = ["Soft", "Glass", "Wood", "Digital"] as const;
const pitches = ["Low", "Mid", "High", "Bright"] as const;

export const uiSounds = recipes.flatMap(([action, category, pitch, duration, notes, noise], recipe) =>
  textures.flatMap((texture, tone) => pitches.map((register, step) => ({
    id: [action.toLowerCase().replaceAll(" ", "-"), texture.toLowerCase(), register.toLowerCase()].join("-"),
    name: action + " · " + texture + " " + register,
    category, notes, noise, tone,
    pitch: pitch * [.69, .87, 1, 1.31][step],
    duration: duration * [1.11, 1.21, .92, .79][tone],
    seed: recipe * 16 + tone * 4 + step + 1,
  }))),
);

export function renderUiSound(sound: (typeof uiSounds)[number]) {
  const rate = 44100;
  const count = Math.ceil(sound.duration * rate);
  const buffer = new ArrayBuffer(44 + count * 2);
  const data = new DataView(buffer);
  const tag = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) data.setUint8(offset + i, value.charCodeAt(i));
  };
  tag(0, "RIFF");
  data.setUint32(4, buffer.byteLength - 8, true);
  tag(8, "WAVEfmt ");
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 1, true);
  data.setUint32(24, rate, true);
  data.setUint32(28, rate * 2, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  tag(36, "data");
  data.setUint32(40, count * 2, true);

  let random = sound.seed;
  const interval = sound.duration / (sound.notes.length + .7);
  for (let sample = 0; sample < count; sample++) {
    const time = sample / rate;
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
    const noise = random / 2147483648 - 1;
    let value = 0;
    sound.notes.forEach((ratio, index) => {
      const elapsed = time - interval * index;
      if (elapsed < 0) return;
      const phase = 2 * Math.PI * sound.pitch * ratio * (elapsed + .0015 * (1 - Math.exp(-60 * elapsed)));
      const fundamental = Math.sin(phase);
      const color = [
        fundamental,
        fundamental * .72 + Math.sin(phase * 2.76) * .28,
        fundamental * .6 + Math.sin(phase * 1.58) * .4,
        fundamental * .62 + Math.sin(phase * 3) * .24 + Math.sin(phase * 5) * .14,
      ][sound.tone];
      const envelope = Math.min(1, elapsed / .005, (sound.duration - time) / .018) *
        Math.exp(-elapsed * [5, 4, 10, 9][sound.tone] / interval);
      value += envelope * (color * (1 - sound.noise) + noise * sound.noise);
    });
    data.setInt16(44 + sample * 2, Math.tanh(value * .66) * 32767, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}
