// Fields consumed by product cards, interactive scenes and film buttons on CMS pages.
// Category blocks resolve their own display fields. Do not expand manualProductOrder
// or load a product's full gallery, documents and related records for a teaser.
export const pageRelations = {
  categories: { title: true, slug: true, catalogHeading: true, parent: true },
  products: {
    _status: true,
    title: true,
    slug: true,
    shortDescription: true,
    sku: true,
    attributes: { name: true, values: true },
    variants: { isActive: true, sku: true, title: true, combinationKey: true },
    mainImage: true,
    catalogImage: true,
    showProductFilm: true,
    promoFilm: true,
    promoFilmMobile: true,
    promoFilmPoster: true,
    localizedFilm: true,
    filmCaption: true,
    filmDuration: true,
    filmAnimation: true,
  },
} as const;
