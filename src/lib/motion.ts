import type { CSSProperties } from "react";

/**
 * Inline style for staggered entrance animations. The `animate-rise` and `animate-twinkle`
 * utilities delay each element by its `--i` index (see globals.css).
 */
export function stagger(index: number): CSSProperties {
  return { "--i": index } as CSSProperties;
}
