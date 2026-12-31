export type WinterTheme = {
  /** "winter" runs from December to February. */
  schedule: "winter" | "always" | "off";
  snow: boolean;
  /** Percentages of the default snowfall. */
  speed: number;
  amount: number;
  size: number;
  /** Sideways drift in pixels per second. Negative blows left. */
  wind: number;
  photoCap: boolean;
  characterCap: boolean;
  homeCap: boolean;
  lights: boolean;
  menuSnow: boolean;
};

export type SnowOptions = Pick<WinterTheme, "speed" | "amount" | "size" | "wind">;

export const winterRanges = {
  speed: { min: 25, max: 300 },
  amount: { min: 25, max: 300 },
  size: { min: 50, max: 200 },
  wind: { min: -60, max: 60 },
} as const;

export const defaultWinterTheme: WinterTheme = {
  schedule: "winter",
  snow: true,
  speed: 100,
  amount: 100,
  size: 100,
  wind: 0,
  photoCap: true,
  characterCap: true,
  homeCap: true,
  lights: false,
  menuSnow: false,
};

const noDecorations = { photoCap: false, characterCap: false, homeCap: false, lights: false, menuSnow: false };
const allCaps = { photoCap: true, characterCap: true, homeCap: true };

export const winterPresets: { name: string; description: string; values: Omit<WinterTheme, "schedule"> }[] = [
  { name: "Quiet snow", description: "Slow, light snow and nothing else",
    values: { ...noDecorations, snow: true, speed: 60, amount: 60, size: 90, wind: 0 } },
  { name: "Santa", description: "Santa caps with gentle snow",
    values: { ...noDecorations, ...allCaps, snow: true, speed: 100, amount: 100, size: 100, wind: 0 } },
  { name: "Christmas", description: "Caps, fairy lights and a snowy menu",
    values: { ...allCaps, lights: true, menuSnow: true, snow: true, speed: 80, amount: 130, size: 110, wind: 0 } },
  { name: "Blizzard", description: "Fast, heavy snow blown sideways",
    values: { ...noDecorations, menuSnow: true, snow: true, speed: 240, amount: 280, size: 80, wind: 50 } },
];

/** Storage key and event name for a visitor's own snow choice. */
export const snowPreference = "snow-preference";

export function isWinterActive(schedule: WinterTheme["schedule"], date = new Date()) {
  if (schedule !== "winter") return schedule === "always";
  return [11, 0, 1].includes(date.getMonth());
}

/** Snow falls in December only; the other winter decorations run through February. */
export function isSnowSeason(schedule: WinterTheme["schedule"], date = new Date()) {
  return schedule === "always" || date.getMonth() === 11;
}

/** Space-separated tokens matched by the [data-winter~="…"] rules in winter.css. */
export function winterDecorations(theme: WinterTheme) {
  return [
    theme.photoCap && "photo",
    theme.characterCap && "character",
    theme.homeCap && "home",
    theme.lights && "lights",
    theme.menuSnow && "menu",
  ].filter(Boolean).join(" ");
}

export function validateWinterTheme(input: unknown): WinterTheme {
  const data = (input && typeof input === "object" ? input : {}) as Partial<Record<keyof WinterTheme, unknown>>;
  const flag = (key: "snow" | "photoCap" | "characterCap" | "homeCap" | "lights" | "menuSnow") =>
    typeof data[key] === "boolean" ? data[key] : defaultWinterTheme[key];
  const amount = (key: keyof typeof winterRanges) => {
    const value = data[key];
    if (typeof value !== "number" || !Number.isFinite(value)) return defaultWinterTheme[key];
    return Math.min(winterRanges[key].max, Math.max(winterRanges[key].min, Math.round(value)));
  };
  return {
    schedule: data.schedule === "always" || data.schedule === "off" ? data.schedule : "winter",
    snow: flag("snow"),
    speed: amount("speed"),
    amount: amount("amount"),
    size: amount("size"),
    wind: amount("wind"),
    photoCap: flag("photoCap"),
    characterCap: flag("characterCap"),
    homeCap: flag("homeCap"),
    lights: flag("lights"),
    menuSnow: flag("menuSnow"),
  };
}
