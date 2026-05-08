import { hash } from "./hash";

// Hash-based picker so categories get a stable color without a database
// lookup. Same algorithm as the web prototype, but expressed as plain hex
// values instead of Tailwind class strings so RN components can consume
// them directly.
type CategoryStyle = {
  tint: string;
  dot: string;
  glow: string;
};

const DARK: CategoryStyle[] = [
  { tint: "#fde68a", dot: "#fcd34d", glow: "rgba(251,191,36,0.2)" }, // amber
  { tint: "#fecdd3", dot: "#fda4af", glow: "rgba(251,113,133,0.2)" }, // rose
  { tint: "#a7f3d0", dot: "#6ee7b7", glow: "rgba(52,211,153,0.2)" }, // emerald
  { tint: "#bae6fd", dot: "#7dd3fc", glow: "rgba(56,189,248,0.2)" }, // sky
  { tint: "#ddd6fe", dot: "#c4b5fd", glow: "rgba(167,139,250,0.2)" }, // violet
  { tint: "#fed7aa", dot: "#fdba74", glow: "rgba(251,146,60,0.2)" }, // orange
  { tint: "#99f6e4", dot: "#5eead4", glow: "rgba(45,212,191,0.2)" }, // teal
  { tint: "#fbcfe8", dot: "#f9a8d4", glow: "rgba(244,114,182,0.2)" }, // pink
];

const LIGHT: CategoryStyle[] = [
  { tint: "#b45309", dot: "#f59e0b", glow: "rgba(251,191,36,0.2)" },
  { tint: "#be123c", dot: "#f43f5e", glow: "rgba(251,113,133,0.2)" },
  { tint: "#047857", dot: "#10b981", glow: "rgba(52,211,153,0.2)" },
  { tint: "#0369a1", dot: "#0ea5e9", glow: "rgba(56,189,248,0.2)" },
  { tint: "#6d28d9", dot: "#8b5cf6", glow: "rgba(167,139,250,0.2)" },
  { tint: "#c2410c", dot: "#f97316", glow: "rgba(251,146,60,0.2)" },
  { tint: "#0f766e", dot: "#14b8a6", glow: "rgba(45,212,191,0.2)" },
  { tint: "#be185d", dot: "#ec4899", glow: "rgba(244,114,182,0.2)" },
];

export function categoryStyle(cat: string, isLight: boolean): CategoryStyle {
  const palette = isLight ? LIGHT : DARK;
  return palette[hash(cat) % palette.length];
}
