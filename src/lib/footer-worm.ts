export const wormCounts = ["random", "1", "2", "3"] as const;
export const wormSizes = ["small", "medium", "large"] as const;
export const wormPauses = [3, 6, 20, 60] as const;

export type FooterWorm = {
  enabled: boolean;
  count: (typeof wormCounts)[number];
  size: (typeof wormSizes)[number] | "random";
  /** Quiet seconds between one appearance and the next. */
  pause: (typeof wormPauses)[number];
  tapToCall: boolean;
  /** Put a hooded rider on the leading worm. */
  rider: boolean;
};

export const defaultFooterWorm: FooterWorm = { enabled: true, count: "random", size: "medium", pause: 6, tapToCall: true, rider: true };

export function validateFooterWorm(input: unknown): FooterWorm {
  if (input === undefined) return defaultFooterWorm;
  if (!input || typeof input !== "object") throw new Error("Invalid sandworm settings.");
  const { enabled, count, size, pause, tapToCall, rider } = input as Partial<FooterWorm>;
  if (!wormCounts.includes(count!)) throw new Error("Choose how many sandworms appear.");
  if (size !== "random" && !wormSizes.includes(size!)) throw new Error("Choose a sandworm size.");
  if (!wormPauses.includes(pause!)) throw new Error("Choose how often the sandworm appears.");
  return { enabled: enabled !== false, count: count!, size: size!, pause: pause!, tapToCall: tapToCall !== false, rider: rider !== false };
}
