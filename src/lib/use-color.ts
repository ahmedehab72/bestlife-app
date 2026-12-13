import { useCSSVariable } from "uniwind";

/** Color tokens defined in `global.css` (`--color-*`). Use for SVG / icon props that can't take className. */
export type ColorToken =
  | "background"
  | "surface"
  | "line"
  | "forest"
  | "forest-soft"
  | "muted"
  | "pink"
  | "pink-soft"
  | "water"
  | "water-soft"
  | "food"
  | "food-soft"
  | "sage"
  | "sage-soft"
  | "danger"
  | "danger-soft";

/** Resolves a color token to its hex value so it stays in sync with `global.css`. */
export function useColor(token: ColorToken): string {
  const value = useCSSVariable(`--color-${token}`);
  return typeof value === "string" ? value : "#000000";
}
