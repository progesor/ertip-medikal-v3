import type { JSONFieldServerProps } from "payload";
import { readPalette } from "@/lib/catalog/finish-swatch";
import { getThemeSettings } from "@/lib/catalog/theme-settings";
import { PaletteEditor } from "./PaletteEditor";

export async function PaletteField({ field, path, payload, readOnly }: JSONFieldServerProps) {
  const shared = field.name === "variantColors";
  const colors = shared ? {} : readPalette((await getThemeSettings(payload)).variantColors);
  return <PaletteEditor path={path} readOnly={readOnly} shared={shared} colors={colors} />;
}
