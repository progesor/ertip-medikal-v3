import type { Product } from "@/payload-types";
import { catalogText } from "./selection";
import { parseLegacyAttributes } from "../sku-engine/legacyPunch";

export type ColorMap = Record<string, string>;
type Attribute = NonNullable<Product["attributes"]>[number];

export const standardColors: ColorMap = {
  "Beyaz": "#f6f6f5", "Krem": "#f0e5cc", "Bej": "#dfdaca", "Vizon": "#937f74",
  "Sütlü Kahve": "#b59e8e", "Kahverengi": "#79523a", "Gümüş": "#bec4ca", "Krom": "#c6cdd2",
  "Altın": "#dfb653", "Açık Gri": "#c7c8cc", "Gri": "#999ba1", "Koyu Gri": "#505054",
  "Siyah": "#303134", "Kırmızı": "#d53437", "Bordo": "#6c2537", "Turuncu": "#f69115",
  "Sarı": "#f4cd37", "Pembe": "#f2a5bc", "Mürdüm": "#9c3565", "Mor": "#814999",
  "Açık Yeşil": "#c8de95", "Yeşil": "#529b66", "Turkuaz": "#51bcbc",
  "Açık Mavi": "#99d7e7", "Mavi": "#5896d4", "Lacivert": "#243b65",
};

export function colorKey(label: string) {
  return catalogText((label ?? "").trim().replace(/\s+/g, " "));
}

const aliases = new Map(Object.entries({
  white: "Beyaz", cream: "Krem", beige: "Bej", taupe: "Vizon", latte: "Sütlü Kahve", brown: "Kahverengi",
  silver: "Gümüş", chrome: "Krom", gold: "Altın", "light gray": "Açık Gri", gray: "Gri", "dark gray": "Koyu Gri",
  black: "Siyah", red: "Kırmızı", burgundy: "Bordo", orange: "Turuncu", yellow: "Sarı", pink: "Pembe",
  plum: "Mürdüm", purple: "Mor", "light green": "Açık Yeşil", green: "Yeşil", turquoise: "Turkuaz",
  "light blue": "Açık Mavi", blue: "Mavi", navy: "Lacivert",
}));
function lookupKey(label: string) {
  const key = colorKey(label).replace(/\bgrey\b/g, "gray");
  return colorKey(aliases.get(key) ?? key);
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[a-f0-9]{6}$/i.test(value);
}

export function validatePalette(input: unknown) {
  if (input == null) return true;
  if (typeof input !== "object" || Array.isArray(input)) return "Renk paletini kontrol edin.";
  const seen = new Set<string>();
  for (const [name, hex] of Object.entries(input)) {
    const key = colorKey(name);
    if (!key || key.length > 120 || !isHexColor(hex)) return "Renk adı ve #RRGGBB biçiminde kod girin.";
    if (seen.has(key)) return "Bu renk adı birden fazla kez kullanılıyor.";
    seen.add(key);
  }
  return true;
}

export function readPalette(input: unknown): ColorMap {
  return input && validatePalette(input) === true ? input as ColorMap : {};
}

function indexed(colors: ColorMap) {
  return new Map(Object.entries(colors).map(([name, hex]) => [colorKey(name), hex]));
}

const defaults = indexed(standardColors);
export function isColorAttribute(name: string) {
  return /(?:^| )(?:renk|rengi|doseme|colou?r|upholstery)$/.test(colorKey(name));
}

// Only the presentation changes. All original option labels and IDs remain SKU inputs.
export function presentAttribute(attribute: Attribute, shared?: unknown) {
  const { id, name, values } = parseLegacyAttributes([attribute])[0] ?? { name: attribute.name, values: [] };
  const mode = attribute.swatchMode ?? "auto";
  const custom = indexed(readPalette(attribute.swatchColors));
  const colorOption = mode === "color" || isColorAttribute(name) || (mode === "text" && custom.size > 0);
  const swatches = new Map<string, string>();
  if (colorOption && mode !== "text") {
    const common = indexed(readPalette(shared));
    for (const value of values) {
      const key = colorKey(value);
      const alias = lookupKey(value);
      const hex = custom.get(key) ?? common.get(key) ?? common.get(alias) ?? defaults.get(alias);
      if (hex) swatches.set(value, hex);
    }
  }
  return { id, name, values: attribute.values, colorOption, swatches: Object.fromEntries(swatches) };
}
