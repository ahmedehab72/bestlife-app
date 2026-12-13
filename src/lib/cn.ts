import { twMerge } from "tailwind-merge";

/** Joins class names, drops falsy values and resolves Tailwind conflicts (last wins). */
export function cn(...classes: (string | false | null | undefined)[]) {
  return twMerge(classes.filter(Boolean).join(" "));
}
