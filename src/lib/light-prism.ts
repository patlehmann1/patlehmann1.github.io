import type { CSSProperties } from "react";
import oneLight from "react-syntax-highlighter/dist/esm/styles/prism/one-light";

/** One Light's hues, darkened just enough to reach a 4.5:1 contrast ratio on the light themes' cards. */
const readableColors: Record<string, string> = {
  "hsl(230, 4%, 64%)": "hsl(230, 4%, 45%)",
  "hsl(230, 1%, 62%)": "hsl(230, 1%, 44%)",
  "hsl(35, 99%, 36%)": "hsl(35, 99%, 32%)",
  "hsl(5, 74%, 59%)": "hsl(5, 74%, 48%)",
  "hsl(119, 34%, 47%)": "hsl(119, 34%, 37%)",
  "hsl(221, 87%, 60%)": "hsl(221, 87%, 55%)",
  "hsl(198, 99%, 37%)": "hsl(198, 99%, 34%)",
};

export const lightPrism: Record<string, CSSProperties> = Object.fromEntries(
  Object.entries(oneLight).map(([token, style]) => {
    const color = typeof style.color === "string" ? readableColors[style.color] : undefined;
    return [token, color ? { ...style, color } : style];
  })
);
