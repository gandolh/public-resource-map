import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "nano",
        "field",
        "place",
        "micro",
        "tag",
        "note",
        "caption",
        "meta",
        "detail",
        "ui",
        "control",
        "body",
        "reading",
        "lead",
        "title",
        "heading",
        "headline",
        "display",
        "hero",
      ],
      shadow: ["e1", "e2", "e3"],
      ease: ["out-fast"],
      animate: ["panel-in"],
    },
    classGroups: {
      z: [{ z: ["chrome", "draw", "panel", "sheet", "nav", "overlay", "dialog", "popup"] }],
    },
  },
  override: {
    conflictingClassGroups: { "font-size": [] },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
