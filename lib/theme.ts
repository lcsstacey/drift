export type Mode = "light" | "twilight" | "night";

export const LIGHT_BG = "#faf9f7";
export const TWILIGHT_BG = "#0a0612";
export const NIGHT_BG = "#1a0d05";

export function bgForMode(mode: Mode): string {
  if (mode === "light") return LIGHT_BG;
  if (mode === "twilight") return TWILIGHT_BG;
  return NIGHT_BG;
}

export function initialModeForHour(h: number): Mode {
  if (h >= 7 && h < 17) return "light";
  if (h >= 17 && h < 21) return "twilight";
  return "night";
}

// Token bundle shared by every screen. Maps to the prototype's per-mode
// classname soup but expressed as plain values so RN components can pick.
export type ThemeTokens = {
  mode: Mode;
  isLight: boolean;
  isNight: boolean;
  bg: string;
  txt: string;
  txtMuted: string;
  txtSubtle: string;
  txtFaint: string;
  txtVeryFaint: string;
  glassBg: string;
  glassBorder: string;
  divider: string;
  accent: string;
};

export function tokensForMode(mode: Mode): ThemeTokens {
  const isLight = mode === "light";
  const isNight = mode === "night";
  return {
    mode,
    isLight,
    isNight,
    bg: bgForMode(mode),
    txt: isLight ? "#1c1917" : "#ffffff",
    txtMuted: isLight ? "#44403c" : "#e7e5e4",
    txtSubtle: isLight ? "#78716c" : "#a8a29e",
    txtFaint: isLight ? "#a8a29e" : "#78716c",
    txtVeryFaint: isLight ? "#d6d3d1" : "#57534e",
    glassBg: isLight ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.06)",
    glassBorder: isLight ? "rgba(120,113,108,0.5)" : "rgba(255,255,255,0.15)",
    divider: isLight ? "rgba(120,113,108,0.2)" : "rgba(255,255,255,0.1)",
    accent: "#a78bfa",
  };
}
