import { cache } from "react";
import type { Payload } from "payload";

// Share the layout's existing theme query within a single request.
export const getThemeSettings = cache(async (payload: Payload) =>
  payload.findGlobal({ slug: "themeSettings" })
    .catch(() => ({ colorPalette: "dark-luxury", borderRadius: "modern", variantColors: null })),
);
