export const profileStatusLabels = {
  hidden: "Hidden",
  online: "Online",
  focus: "Focus",
  "do-not-disturb": "Do Not Disturb",
} as const;

export type ProfileStatus = keyof typeof profileStatusLabels;
