import type { Block } from "payload";
import { organizeBlockFields } from "./editorLayout";

const cover = "Kapak ve tanıtım";
const content = "Metin ve görseller";
const products = "Ürünler";
const company = "Kurumsal";
const contact = "İletişim ve yönlendirme";

// One registry supplies both the native block picker and the page outline.
// Only static drawing commands are encoded. Editor text is rendered by React.
const navy = "#173d53",
  teal = "#128481",
  mint = "#a4dcd2",
  pale = "#ddedea",
  gray = "#a7becc",
  white = "#fff";
const box = (x: number, y: number, w: number, h: number, c = gray, r = 3) =>
  '<rect x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" rx="' +
  r +
  '" fill="' +
  c +
  '"/>';
const dot = (x: number, y: number, r: number, c = teal) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
const lines = (x: number, y: number, w: number, c = gray) =>
  box(x, y, w, 3, c) + box(x, y + 7, w * 0.75, 3, c);
const photo = (x: number, y: number, w: number, h: number, c = mint) =>
  '<svg x="' +
  x +
  '" y="' +
  y +
  '" width="' +
  w +
  '" height="' +
  h +
  '" viewBox="0 0 100 80" preserveAspectRatio="none">' +
  box(0, 0, 100, 80, c, 6) +
  dot(69, 22, 8, white) +
  '<path fill="#499993" d="M0 69 32 29 58 57 73 41 100 68V80H0Z"/></svg>';
const trio = (draw: (x: number, i: number) => string) =>
  [0, 1, 2].map((i) => draw(15 + 52 * i, i)).join("");
const stack = (draw: (y: number, i: number) => string) =>
  [0, 1, 2].map((i) => draw(40 + 22 * i, i)).join("");
const head = box(54, 17, 72, 7, navy);
const title = box(15, 34, 58, 7, navy) + lines(15, 51, 60);
const call = box(15, 72, 33, 10, teal, 5);
const play = (x: number, y: number) =>
  dot(x, y, 11, white) + '<path fill="' + teal + '" d="M' + (x - 3) + " " + (y - 5) + 'l8 5-8 5z"/>';
const plus = (x: number, y: number) =>
  dot(x, y, 8, white) + box(x - 4, y - 1, 8, 2, teal) + box(x - 1, y - 4, 2, 8, teal);
const card = (x: number) =>
  box(x, 35, 46, 68, pale, 5) + photo(x + 4, 39, 38, 34) + box(x + 5, 80, 31, 4, navy);
const coverArt = title + call + photo(88, 14, 78, 92);
const catalog: Record<string, [string, string, string]> = {
  hero: [cover, "Kapak", coverArt],
  heroSlider: [
    cover,
    "Kayan kapak",
    photo(9, 10, 162, 85, pale) +
      box(26, 32, 76, 8, navy) +
      box(26, 47, 50, 4, teal) +
      dot(80, 105, 3, gray) +
      box(86, 102, 14, 6, teal) +
      dot(106, 105, 3, gray),
  ],
  productScene: [
    products,
    "Etkileşimli ürün sahnesi",
    photo(9, 10, 162, 100) + plus(45, 62) + plus(104, 32) + plus(135, 78),
  ],
  productStage: [products, "Ürün ve film vitrini", head + trio((x) => card(x) + play(x + 23, 55))],
  featuredProducts: [
    products,
    "Öne çıkan ürünler",
    head + trio((x) => card(x) + box(x + 5, 90, 22, 5, teal)),
  ],
  productCategoryShowcase: [
    products,
    "Kategori vitrini",
    head + trio((x) => photo(x, 36, 46, 54) + box(x, 96, 32, 5, teal)),
  ],
  visualGuide: [
    products,
    "Teknik çizim",
    head +
      box(23, 38, 134, 63, pale) +
      box(45, 58, 86, 24, white) +
      box(47, 90, 84, 2, teal) +
      box(39, 55, 2, 28, teal) +
      box(133, 55, 2, 28, teal) +
      dot(71, 70, 8, teal) +
      dot(109, 70, 8, navy),
  ],
  content: [
    content,
    "Metin",
    head + lines(25, 38, 130) + lines(25, 55, 112) + lines(25, 76, 130) + box(25, 92, 78, 3),
  ],
  mediaText: [
    content,
    "Görsel ve metin",
    photo(14, 18, 70, 84) + box(96, 34, 64, 7, navy) + lines(96, 53, 66) + lines(96, 70, 54),
  ],
  videoMedia: [content, "Video", photo(12, 12, 156, 96, navy) + play(90, 60)],
  gallery: [
    content,
    "Fotoğraf galerisi",
    photo(12, 12, 95, 96) + photo(113, 12, 55, 45, pale) + photo(113, 63, 55, 45, gray),
  ],
  newsFeed: [content, "Haber akışı", head + trio((x) => card(x) + lines(x + 5, 90, 34))],
  features: [
    content,
    "Özellikler",
    head + trio((x) => dot(x + 19, 49, 10) + box(x, 68, 39, 4, navy) + lines(x, 79, 43)),
  ],
  timeline: [
    company,
    "Zaman çizelgesi",
    box(89, 10, 2, 100, mint) +
      stack((y, i) => dot(90, y - 3, 5) + lines(i === 1 ? 103 : 22, y - 6, 54)),
  ],
  process: [
    company,
    "Süreç adımları",
    head +
      box(35, 52, 110, 2, mint) +
      trio(
        (x, i) =>
          dot(x + 23, 53, 12, i === 0 ? navy : teal) + dot(x + 23, 53, 4, white) + lines(x + 4, 77, 40),
      ),
  ],
  team: [
    company,
    "Ekip",
    head +
      trio(
        (x) =>
          dot(x + 22, 57, 20, pale) +
          dot(x + 22, 52, 7) +
          box(x + 10, 62, 24, 11, teal, 6) +
          box(x + 4, 86, 36, 4, navy) +
          box(x + 9, 94, 26, 3),
      ),
  ],
  stats: [
    company,
    "Rakamlarla",
    box(9, 17, 162, 86, navy) + trio((x) => box(x + 5, 40, 30, 15, mint) + lines(x + 4, 67, 38, white)),
  ],
  logoSlider: [
    company,
    "Logo bandı",
    head +
      box(9, 39, 162, 47, pale) +
      trio((x, i) => dot(x + 10, 62, 9, i === 1 ? navy : teal) + box(x + 22, 58, 24, 7, navy)),
  ],
  testimonial: [
    company,
    "Müşteri yorumları",
    box(17, 15, 146, 90, pale) +
      dot(36, 34, 5) +
      dot(48, 34, 5) +
      lines(31, 50, 117) +
      dot(39, 82, 10, teal) +
      box(56, 78, 50, 5, navy),
  ],
  certificateGrid: [
    company,
    "Sertifikalar",
    head +
      trio(
        (x) =>
          box(x, 33, 45, 69, pale) +
          box(x + 4, 37, 37, 61, white) +
          box(x + 10, 46, 25, 4, navy) +
          lines(x + 10, 59, 25) +
          dot(x + 23, 84, 7),
      ),
  ],
  faq: [
    contact,
    "Sıkça sorulan sorular",
    head + stack((y) => box(19, y, 142, 18, pale) + box(29, y + 7, 82, 4, navy) + plus(149, y + 9)),
  ],
  actionGuide: [
    contact,
    "Yönlendirme kartları",
    head + trio((x) => box(x, 37, 46, 65, pale) + lines(x + 6, 50, 34) + box(x + 6, 81, 30, 9, teal)),
  ],
  cta: [
    contact,
    "Eylem çağrısı",
    box(9, 22, 162, 76, navy) +
      box(48, 39, 84, 7, white) +
      box(61, 53, 58, 3, mint) +
      box(69, 69, 42, 11, teal),
  ],
  location: [
    contact,
    "Konum ve adres",
    title +
      lines(15, 70, 56) +
      box(85, 15, 81, 90, pale) +
      '<path d="M85 66 166 40M112 15 149 105M85 45 166 89" fill="none" stroke="white" stroke-width="6"/>' +
      dot(126, 54, 12) +
      dot(126, 54, 4, white),
  ],
  contactForm: [
    contact,
    "İletişim ve talep formu",
    title +
      lines(15, 75, 56) +
      box(86, 13, 82, 94, pale) +
      box(94, 22, 66, 11, white) +
      box(94, 39, 66, 11, white) +
      box(94, 56, 66, 24, white) +
      box(94, 87, 32, 10, teal),
  ],
  newsletter: [
    contact,
    "Bülten aboneliği",
    box(9, 19, 162, 82, pale) +
      box(47, 37, 86, 8, navy) +
      box(28, 61, 86, 17, white) +
      box(118, 61, 34, 17, teal),
  ],
};

export function blockInfo(slug: string) {
  const [group, label, drawing] = catalog[slug] || [content, slug, head + lines(42, 58, 96)];
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120">' +
    box(0, 0, 180, 120, white, 0) +
    drawing +
    "</svg>";
  return { group, label, url: "data:image/svg+xml," + encodeURIComponent(svg) };
}
export function withPreview(block: Block): Block {
  const { group, label, url } = blockInfo(block.slug);
  return {
    ...block,
    fields: organizeBlockFields(block.fields),
    labels: { singular: label, plural: block.labels?.plural || label },
    admin: {
      ...block.admin,
      components: {
        ...block.admin?.components,
        Label: {
          path: "/components/admin/AdminBlockRowLabel#AdminBlockRowLabel",
          clientProps: { kind: block.slug },
        },
      },
      group,
      images: { ...block.admin?.images, thumbnail: { url, alt: label } },
    },
  };
}
