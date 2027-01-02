"use client";

import { preload } from "react-dom";

// A client component on purpose: in a server component this hint also fires
// when another page prefetches the route.
export function PreloadPoster({ src }: { src: string }) {
  preload(src, { as: "image", fetchPriority: "high" });
  return null;
}
