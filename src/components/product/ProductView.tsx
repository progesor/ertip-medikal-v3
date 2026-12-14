"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GalleryMatch } from "@/lib/catalog/option-galleries";
import type { presentAttribute } from "@/lib/catalog/finish-swatch";
import { ProductFacts } from "./ProductFacts";
import { CopySelection, ProductSupport } from "./SelectionActions";
import { ProductMedia } from "./ProductMedia";
import { VariantBrowser } from "./VariantBrowser";
import { codeKey, codeMatches, dimensionLabel, resolveVariant, selectionParams, shareSelection } from "@/lib/catalog/selection";
import { getProductsPath, getQuoteCartPath, localizeInternalHref } from "@/lib/i18n/routing";
import type { CatalogVariant } from "@/types/product-presentation";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Award,
  Download,
  FileText,
  Info,
  PackageOpen,
  PlayCircle,
  Ruler,
  ShoppingCart,
  X,
} from "lucide-react";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { ProductGallery } from "@/components/product/ProductGallery";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCart } from "@/providers/CartProvider";
import { catalogLabel } from "@/lib/i18n/catalogLabels";
import { useSiteLocale, useUiDictionary } from "@/providers/SiteLocaleProvider";

import { parseLegacyAttributes } from "@/lib/sku-engine/legacyPunch";
import { getVariantSelection } from "@/lib/sku-engine/storefrontSelection";

type LogisticsMode = "sidebar" | "wide";

type LogisticsProps = {
  mode: LogisticsMode;
  product: any;
};

type VerificationResponse = {
  success?: boolean;
  fileUrl?: string;
  message?: string;
};

function getYouTubeId(url: string) {
  if (!url) return null;

  const expression =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(expression);

  return match && match[2].length === 11 ? match[2] : null;
}

function NetDimensions({ mode, product }: LogisticsProps) {
  const dictionary = useUiDictionary();

  if (!product.width && !product.height && !product.depth && !product.weight) {
    return null;
  }

  if (mode === "sidebar") {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-surface-muted p-6">
        <h4 className="flex items-center gap-2 text-md font-bold text-text-main">
          <Ruler className="h-4 w-4 text-primary" />
          {dictionary.product.netDimensions}
        </h4>
        <ul className="space-y-2 text-sm">
          {(product.width || product.height || product.depth) && (
            <li className="flex justify-between border-b border-border pb-2">
              <span className="text-text-muted">
                {dictionary.product.dimensionsShort}
              </span>
              <strong className="text-text-main">
                {product.width || "-"}x{product.height || "-"}x
                {product.depth || "-"} mm
              </strong>
            </li>
          )}
          {product.weight && (
            <li className="flex justify-between pt-1">
              <span className="text-text-muted">
                {dictionary.product.netWeight}
              </span>
              <strong className="text-text-main">{product.weight} gr</strong>
            </li>
          )}
        </ul>
      </div>
    );
  }

  const dimensions = [
    { label: dictionary.product.width, value: product.width, unit: "mm" },
    { label: dictionary.product.height, value: product.height, unit: "mm" },
    { label: dictionary.product.depth, value: product.depth, unit: "mm" },
    {
      label: dictionary.product.netWeightShort,
      value: product.weight,
      unit: "gr",
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="flex items-center gap-2 text-xl font-bold text-text-main">
        <span className="h-6 w-1.5 rounded-full bg-primary" />
        {dictionary.product.dimensionsAndWeight}
      </h3>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {dimensions.map(
          (item) =>
            item.value && (
              <div
                key={item.label}
                className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-text-muted">
                  {item.label}
                </p>
                <p className="text-lg font-black text-text-main">
                  {item.value}{" "}
                  <span className="text-sm font-normal text-text-muted">
                    {item.unit}
                  </span>
                </p>
              </div>
            ),
        )}
      </div>
    </div>
  );
}

function PackagingTable({ mode, product }: LogisticsProps) {
  const locale = useSiteLocale();
  const dictionary = useUiDictionary();

  if (!Array.isArray(product.packaging) || product.packaging.length === 0) {
    return null;
  }

  if (mode === "sidebar") {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-surface-muted p-6">
        <h4 className="flex items-center gap-2 text-md font-bold text-text-main">
          <PackageOpen className="h-4 w-4 text-primary" />
          {dictionary.product.logisticsInfo}
        </h4>
        <div className="space-y-3">
          {product.packaging.map((packaging: any, index: number) => (
            <div
              key={packaging.id || index}
              className="border-b border-border pb-3 text-sm last:border-0 last:pb-0"
            >
              <p className="mb-1 font-bold text-text-muted">
                {catalogLabel(packaging.packageLabel, locale)}{" "}
                <span className="text-primary">
                  ({packaging.quantity} {dictionary.product.quantityUnit})
                </span>
              </p>
              <p className="text-xs text-text-muted">
                {dictionary.product.size}: {packaging.p_width}x
                {packaging.p_height}x{packaging.p_depth} cm
              </p>
              <p className="mt-0.5 text-xs text-text-muted">
                {dictionary.product.grossWeight}:{" "}
                <strong className="text-text-muted">
                  {packaging.grossWeight} kg
                </strong>
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-10 space-y-4">
      <h3 className="flex items-center gap-2 text-xl font-bold text-text-main">
        <span className="h-6 w-1.5 rounded-full bg-primary" />
        {dictionary.product.logisticsAndPackaging}
      </h3>
      <div className="overflow-hidden rounded-2xl border border-border shadow-sm">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border bg-surface-muted">
            <tr>
              <th className="px-6 py-4 font-bold text-text-main">
                {dictionary.product.packagingForm}
              </th>
              <th className="px-6 py-4 font-bold text-text-main">
                {dictionary.product.packageQuantity}
              </th>
              <th className="px-6 py-4 font-bold text-text-main">
                {dictionary.product.dimensionsCm}
              </th>
              <th className="px-6 py-4 font-bold text-text-main">
                {dictionary.product.grossWeight}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {product.packaging.map((packaging: any, index: number) => (
              <tr
                key={packaging.id || index}
                className="transition-colors hover:bg-surface-muted/50"
              >
                <td className="px-6 py-4 font-bold text-text-muted">
                  {catalogLabel(packaging.packageLabel, locale)}
                </td>
                <td className="px-6 py-4 text-text-muted">
                  {packaging.quantity} {dictionary.product.quantityUnit}
                </td>
                <td className="px-6 py-4 font-mono text-text-muted">
                  {packaging.p_width}x{packaging.p_height}x{packaging.p_depth}
                </td>
                <td className="px-6 py-4 font-bold text-text-main">
                  {packaging.grossWeight} kg
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function focusSection(id: string) {
  const target = document.getElementById(id);
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "start" });
}

export function ProductView({ product }: any) {
  const { addToCart, cartItems, cartReady } = useCart();
  const router = useRouter();
  const locale = useSiteLocale();
  const dictionary = useUiDictionary();
  const searchParams = useSearchParams();
  const rows: CatalogVariant[] = product.variants ?? [];
  const sku = searchParams.get("sku") || "";
  const variantId = searchParams.get("variant") || "";
  const selectedRow = resolveVariant(rows, sku, variantId);
  const editId = searchParams.get("edit");
  const editing = editId ? cartItems.find(item =>
    item.id === String(product.id) && (item.variantId || item.sku) === editId
  ) : undefined;
  const unresolved = Boolean((sku || variantId) && rows.length && !selectedRow);
  const ambiguous = unresolved && codeMatches(rows, sku).length > 1;
  const attributes = useMemo(() => parseLegacyAttributes(product.attributes), [product.attributes]);
  const options = useMemo(() => (product.variants ?? []).map((variant: any) => ({
    variant,
    selection: getVariantSelection(attributes, variant),
  })), [attributes, product.variants]);
  // Manually keyed catalogues can have different equipment options for each colour and motor.
  const keyedSelections = useMemo(() => {
    if (!options.length || !options.every(({ variant }: { variant: { combinationKey?: string } }) => variant.combinationKey)) return null;
    return options
      .filter(({ variant }: { variant: { isActive?: boolean } }) => variant.isActive !== false)
      .map(({ selection }: { selection: Record<string, string> }) => selection) as Record<string, string>[];
  }, [options]);
  const [partial, setPartial] = useState<Record<string, string> | null>(null);
  const selectedAttrs = useMemo(() =>
    selectedRow ? getVariantSelection(attributes, selectedRow) :
    (unresolved ? {} : partial ?? keyedSelections?.[0] ?? options.find(({variant}: {variant: CatalogVariant}) => variant.isActive !== false)?.selection ?? {}),
    [attributes, selectedRow, unresolved, partial, keyedSelections, options]);

  function updateSelection(row?: CatalogVariant, selection?: Record<string, string>, fromList = false) {
    const url = new URL(window.location.href);
    for (const key of ["sku", "variant"]) url.searchParams.delete(key);
    if (row) selectionParams(row, rows).forEach((val, key) => url.searchParams.set(key, val));
    if (fromList) url.searchParams.delete("tab");
    setPartial(selection ?? null);
    window.history.replaceState(null, "", url.pathname + url.search);
    if (fromList) document.getElementById("product-options")?.focus();
  }

  function chooseAttrs(next: Record<string, string>) {
    const candidates = options.filter(({variant, selection}: {variant: CatalogVariant; selection: Record<string, string>}) =>
      variant.isActive !== false && attributes.every(({name}) => next[name] && selection[name] === next[name]));
    const row = candidates.length === 1 ? candidates[0].variant :
      candidates.find(({variant}: {variant: CatalogVariant}) => variant.sku && candidates.every(
        ({variant: other}: {variant: CatalogVariant}) => variant === other || other.sku?.startsWith(variant.sku + "-")
      ))?.variant;
    updateSelection(row, next);
  }

  const [manualCode, setManualCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifiedDoc, setVerifiedDoc] = useState<{
    url: string;
    label: string;
  } | null>(null);

  const pendingSection = useRef<string | null>(null);
  const headerTabs = "min-h-12 rounded-none border-b-2 border-transparent px-3 py-3 text-sm font-semibold data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:shadow-none md:px-6 md:text-base";
  const hasSpecs = Array.isArray(product.specs) && product.specs.length > 0;
  const requestedTab = searchParams.get("tab");
  const activeTab = requestedTab === "variants" && rows.length ? requestedTab :
    requestedTab === "video" && getYouTubeId(product.videoUrl || "") ? requestedTab :
    requestedTab === "docs" && (product.publicDocs?.length || product.protectedDocs?.length) ? requestedTab : "description";

  function chooseTab(tab: string) {
    const url = new URL(window.location.href);
    if (tab === "description") url.searchParams.delete("tab");
    else url.searchParams.set("tab", tab);
    window.history.replaceState(null, "", url.pathname + url.search);
  }
  useEffect(() => {
    if (pendingSection.current) {
      focusSection(pendingSection.current);
      pendingSection.current = null;
    }
  }, [activeTab]);

  function showSection(tab: string, section: string) {
    if (tab === activeTab) focusSection(section);
    else {
      pendingSection.current = section;
      chooseTab(tab);
    }
  }

  const chosenSku = selectedRow?.sku || "";
  const matches = useMemo(() => {
    if (!attributes.length) return options.slice(0, 1);
    return options.filter(({ selection }: { selection: Record<string, string> }) =>
      attributes.every(({ name }) => selectedAttrs[name] && selection[name] === selectedAttrs[name]),
    );
  }, [attributes, options, selectedAttrs]);

  // Separate catalogue references can describe identical equipment. Only offer
  // an explicit reference choice if each row can also be identified at checkout.
  const references: string[] = matches.length > 1 && keyedSelections
    ? matches.filter(({ variant }: any) => variant.isActive !== false).map(({ variant }: any) => variant.sku)
    : [];
  const selectable = references.length > 0 && references.every(Boolean) && new Set(references).size === references.length;
  const baseSku = selectable && references.find(code => references.every(other => other === code || other.startsWith(code + "-")));
  const reference = references.includes(chosenSku) ? chosenSku : baseSku;
  const currentVariant = unresolved ? undefined : selectedRow ??
    (matches.length === 1 ? matches[0].variant :
    selectable && reference ? matches.find(({ variant }: any) => variant.sku === reference)?.variant : undefined);
  const hasCompleteVariantSelection = Boolean(currentVariant);
  const selectedSku = (options.length ? currentVariant?.sku : product.sku) || "";
  const modelBadge = selectedSku
    ? "SKU: " + selectedSku
    : currentVariant?.title && currentVariant.isActive !== false
      ? catalogLabel(currentVariant.title, locale)
      : rows.length ? (storefrontText(locale, "Seçenekleri belirleyin", "Choose options")) : "";
  const canAddToCart = options.length === 0 || (hasCompleteVariantSelection && currentVariant.isActive !== false);

  const sharePath = shareSelection(getProductsPath(locale, product.slug), currentVariant, rows);

  const shownAttributes: ReturnType<typeof presentAttribute>[] = product.attributes ?? [];
  const hasColorOptions = shownAttributes.some(attribute => attribute.colorOption);
  const mediaVariant = useMemo(() => {
    if (!hasCompleteVariantSelection || !currentVariant) return null;

    if (
      Array.isArray(currentVariant.variantImages) &&
      currentVariant.variantImages.length > 0
    ) {
      return currentVariant;
    }

    if (product.inheritVariantImagesFromPrevious === false) return null;
    // Never inherit a previous colour, even in text-only mode.
    if (hasColorOptions) return null;

    const currentIndex = product.variants.indexOf(currentVariant);

    if (currentIndex === undefined || currentIndex <= 0) return null;

    for (let index = currentIndex - 1; index >= 0; index -= 1) {
      const previousVariant = product.variants[index];

      if (
        Array.isArray(previousVariant?.variantImages) &&
        previousVariant.variantImages.length > 0
      ) {
        return previousVariant;
      }
    }

    return null;
  }, [
    currentVariant,
    hasCompleteVariantSelection,
    hasColorOptions,
    product.inheritVariantImagesFromPrevious,
    product.variants,
  ]);

  const verifyDocument = useCallback(
    async (docLabel: string, code: string) => {
      if (!code.trim()) {
        setVerifyError(dictionary.product.accessCodeRequired);
        return;
      }

      setIsVerifying(true);
      setVerifyError(null);

      try {
        const response = await fetch("/api/verify-manual", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: product.id,
            code: code.trim(),
            docLabel,
          }),
        });
        const data = (await response.json()) as VerificationResponse;

        if (response.ok && data.success && data.fileUrl) {
          setVerifiedDoc({ url: data.fileUrl, label: docLabel });
          return;
        }

        setVerifyError(dictionary.product.invalidCode);
        window.setTimeout(() => setVerifyError(null), 5000);
      } catch {
        setVerifyError(dictionary.product.verificationUnavailable);
        window.setTimeout(() => setVerifyError(null), 5000);
      } finally {
        setIsVerifying(false);
      }
    },
    [dictionary.product, product.id],
  );

  const videoId = getYouTubeId(product.videoUrl || "");
  const logisticsPosition = product.logisticDisplayPosition || "below";

  const mainProductImages = useMemo(() => {
    if (typeof product.mainImage === "object" && product.mainImage?.url) {
      return [
        {
          url: product.mainImage.url,
          alt: product.mainImage.alt || product.title,
        },
      ];
    }

    return [];
  }, [product.mainImage, product.title]);

  const sharedProductImages = useMemo(() => {
    if (!Array.isArray(product.gallery)) return [];

    return product.gallery.flatMap((item: any) => {
      const image = item?.image;

      return typeof image === "object" && image?.url
        ? [{ url: image.url, alt: image.alt || product.title }]
        : [];
    });
  }, [product.gallery, product.title]);

  const galleryMatch: GalleryMatch | undefined = currentVariant?.galleryMatch;
  const optionLabel = galleryMatch?.values.map(value => catalogLabel(value, locale)).join(" / ");
  const variantImages = useMemo(() => {
    if (galleryMatch) return galleryMatch.images;
    if (!Array.isArray(mediaVariant?.variantImages)) return [];

    return mediaVariant.variantImages.flatMap((item: any) => {
      const image = item?.image;

      return typeof image === "object" && image?.url
        ? [
            {
              url: image.url,
              alt:
                image.alt ||
                `${product.title} - ${catalogLabel(currentVariant?.title || mediaVariant.title, locale)}`,
            },
          ]
        : [];
    });
  }, [galleryMatch, currentVariant?.title, mediaVariant, product.title, locale]);

  const selectedPhoto = galleryMatch || (hasColorOptions && mediaVariant === currentVariant)
    ? variantImages[0] : null;

  // A default order code is not an explicit choice of the detail view.
  const pairedViews = !galleryMatch && !hasColorOptions && product.hideMainImageWhenVariantSelected === false &&
    mainProductImages.length > 0 && variantImages.length > 0;
  const coverFirst = pairedViews && !selectedRow;
  const displayedProductImages = useMemo(() => {
    if (galleryMatch) return galleryMatch.images;
    const seenUrls = new Set<string>();
    const hasVariantMedia = variantImages.length > 0;
    const includeMainImage =
      !hasVariantMedia || product.hideMainImageWhenVariantSelected === false;
    const images = [
      ...(coverFirst ? mainProductImages : []),
      ...variantImages,
      ...(includeMainImage && !coverFirst ? mainProductImages : []),
      ...sharedProductImages,
    ];

    return images.filter((image) => {
      if (seenUrls.has(image.url)) return false;

      seenUrls.add(image.url);
      return true;
    });
  }, [
    coverFirst,
    galleryMatch,
    mainProductImages,
    product.hideMainImageWhenVariantSelected,
    sharedProductImages,
    variantImages,
  ]);

  const handleAddToCart = () => {
    if (!cartReady || !canAddToCart || (editId && !editing)) return;
    addToCart({
      variantId: currentVariant?.id || undefined,
      id: String(product.id),
      title: product.title,
      slug: product.slug,
      localizedIdentity: product.cartLocalizedIdentity,
      variant: currentVariant?.title || dictionary.product.defaultVariant,
      sku: selectedSku,
      ...(currentVariant?.combinationKey
        ? { combinationKey: currentVariant.combinationKey }
        : {}),
      image: displayedProductImages[0]?.url || "",
    }, editing);
    if (editing) router.replace(getQuoteCartPath(locale));
  };

  return (
    <div className="container relative mx-auto max-w-7xl px-4 pt-1 md:pt-6">
      {verifiedDoc && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-surface-inverse/95 p-2 backdrop-blur-md sm:p-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-4 rounded-t-3xl bg-surface p-4 shadow-2xl sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <h3 className="flex items-center gap-2 line-clamp-1 font-bold text-text-main">
                <FileText className="h-5 w-5 shrink-0 text-primary" />
                {catalogLabel(verifiedDoc.label, locale)}
              </h3>
              <p className="flex items-center gap-1.5 text-[10px] italic text-text-muted md:text-xs">
                <Info className="h-3 w-3 text-text-muted" />
                {dictionary.product.saveDocumentHint}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
              <a
                href={verifiedDoc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-2xl bg-primary/10 px-5 py-2.5 text-sm font-bold text-primary shadow-sm transition-all hover:bg-primary hover:text-primary-foreground"
              >
                <Download className="h-4 w-4" />
                {dictionary.product.downloadOrOpen}
              </a>
              <button
                type="button"
                onClick={() => setVerifiedDoc(null)}
                className="rounded-2xl bg-error/10 p-2.5 text-error transition-all hover:bg-error hover:text-error-foreground"
                title={dictionary.common.close}
                aria-label={dictionary.product.closeViewer}
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-6xl flex-1 overflow-hidden rounded-b-3xl bg-surface-muted shadow-2xl">
            <iframe
              src={`${verifiedDoc.url}#toolbar=0`}
              className="h-full w-full border-none"
              title={catalogLabel(verifiedDoc.label, locale)}
            />
          </div>
        </div>
      )}

      <AnimatePresence>
        {verifyError && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-8 right-8 z-[110] flex min-w-[300px] items-center gap-3 rounded-2xl border-l-4 border-l-error bg-surface p-4 shadow-2xl"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-error/10 text-error">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-text-main">
                {dictionary.product.accessDenied}
              </p>
              <p className="text-xs text-text-muted">{verifyError}</p>
            </div>
            <button
              type="button"
              onClick={() => setVerifyError(null)}
              className="p-1 text-text-muted hover:text-text-main"
              aria-label={dictionary.product.closeError}
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mb-6 grid grid-cols-1 gap-y-4 lg:mb-10 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-14">
        <div className="min-w-0 lg:col-start-2 lg:row-start-1">
            <h1 className="mb-2 text-balance text-2xl font-bold leading-tight tracking-tight text-text-main sm:text-3xl lg:mb-4 lg:text-4xl">
              {product.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              {(!rows.length || rows.some(row => row.isActive !== false)) && <span className="inline-flex items-center gap-1.5 font-semibold text-success">
                <span className="size-2 rounded-full bg-success" />{dictionary.product.inStock}
              </span>}
              {modelBadge && <span aria-live="polite" className={`max-w-full rounded-xl border border-border/70 bg-surface-muted px-2 py-1 text-xs font-semibold text-text-muted [overflow-wrap:anywhere] ${selectedSku ? "font-mono" : ""}`}>
                {modelBadge}
              </span>}
              {product.isOriginalErtipProduct !== false && (
                <span className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 font-semibold text-primary">
                  <Award className="h-4 w-4" />
                  {dictionary.product.originalErtipProduct}
                </span>
              )}
            </div>
        </div>
        <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <div id="product-gallery" className="scroll-mt-24 lg:sticky lg:top-24">
        <ProductGallery
          key={
            coverFirst ? "cover" : galleryMatch?.images.some(image => image.focus)
              ? "option-gallery"
              : hasCompleteVariantSelection && currentVariant
                ? currentVariant.id || currentVariant.sku
                : "default"
          }
          images={displayedProductImages}
          widePair={pairedViews && displayedProductImages.length === 2 &&
            product.mainImage.height > 0 && product.mainImage.width / product.mainImage.height >= 1.49}
          studioGallery={product.studioGallery}
          layout={product.galleryLayout}
          productTitle={
            variantImages.length > 0
              ? `${product.title} - ${optionLabel || catalogLabel(currentVariant?.title, locale)}`
              : product.title
          }
        />

          <ProductMedia title={product.title} film={product.film} general={product.generalCloseUp} rows={rows} selected={currentVariant}
            select={row => updateSelection(row, undefined, true)} />
          {galleryMatch?.note && (
            <p className="mt-2 text-sm text-text-muted">
              <strong className="text-text-main">{optionLabel}</strong>
              {" · "}{galleryMatch.note}
            </p>
          )}
          {currentVariant && hasColorOptions && !selectedPhoto && (
            <p className="mt-3 flex gap-2 text-sm text-text-muted"><Info className="size-4 shrink-0" />
              {storefrontText(locale, "Genel ürün fotoğrafı. Seçtiğiniz renk ve donanımı seçim özetinde görebilirsiniz.", "General product photo. Your selected colour and options are listed in the summary.")}
            </p>
          )}
        </div>
        </div>
        <div id="product-options" tabIndex={-1} className="flex min-w-0 scroll-mt-24 flex-col gap-4 focus:outline-none lg:col-start-2 lg:row-start-2">
          {product.shortDescription && (
            <p className="text-pretty text-[0.9375rem] leading-relaxed text-text-muted sm:text-base">
              {product.shortDescription}
            </p>
          )}

          <div className="-mt-2 flex flex-wrap items-center gap-x-3 border-b border-border/80 pb-1 text-xs sm:gap-x-5 sm:text-sm">
            {hasSpecs && <button type="button" onClick={() => showSection("description", "product-specs")}
              className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline sm:gap-1.5">
              <Ruler aria-hidden className="hidden size-4 sm:block" />
              <span className="sm:hidden">{storefrontText(locale, "Özellikler", "Specs")}</span>
              <span className="hidden sm:inline">{storefrontText(locale, "Teknik özellikler", "Specifications")}</span>
            </button>}
            {product.hasDrawings && <a href="#technical-drawing" className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">
              {storefrontText(locale, "Teknik çizim", "Technical drawing")}
            </a>}
            {product.hasAccessories && <a href="#accessories" className="inline-flex min-h-11 items-center font-semibold text-primary hover:underline">
              {storefrontText(locale, "Aksesuarlar", "Accessories")}
            </a>}
            {rows.length > 1 && (
              <button type="button" onClick={() => showSection("variants", "product-information")}
                className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline sm:gap-1.5">
                {storefrontText(locale, "Modeller", "Models")} ({rows.length})
              </button>
            )}
            {(!rows.length || canAddToCart) && <CopySelection key={sharePath} locale={locale} href={sharePath} />}
          </div>
          {shownAttributes.length > 0 && (
            <div className="space-y-4">
              {unresolved && <p role="status" className="rounded-lg bg-surface-muted p-3 text-sm font-semibold">
                {ambiguous ? (storefrontText(locale, "Bu kod birden çok seçeneğe ait. Aşağıdaki listeden modeli seçin.", "This code has multiple options. Select the exact model below.")) :
                  storefrontText(locale, "Bu seçim bulunamadı. Lütfen yeni bir seçim yapın.", "This selection is unavailable. Choose another option.")}
              </p>}
              {shownAttributes.map((attribute, index) => {
                const earlier = attributes.slice(0, index);
                const available = keyedSelections?.filter(selection =>
                  earlier.every(({ name }) => selection[name] === selectedAttrs[name])
                );
                const values = String(attribute.values || "").split("-").map(value => value.trim())
                  .filter(value => value && (!available || available.some(selection => selection[attribute.name] === value)));

                const hasSwatches = values.some(value => Object.hasOwn(attribute.swatches, value));

                function choose(value: string) {
                  if (selectedAttrs[attribute.name] === value) return;
                  const next = { ...selectedAttrs, [attribute.name]: value };
                  if (!available) { chooseAttrs(next); return; }
                  const candidates = available.filter(selection => selection[attribute.name] === value);
                  // Keep subsequent choices where the new catalogue row permits them.
                  let compatible = candidates;
                  for (const { name } of attributes.slice(index + 1)) {
                    const same = compatible.filter(selection => selection[name] === selectedAttrs[name]);
                    if (same.length) compatible = same;
                  }
                  if (compatible[0]) chooseAttrs(compatible[0]);
                }

                return (
                  <fieldset key={attribute.id || index} className="min-w-0">
                    <legend className="mb-2 text-sm font-semibold text-text-main">
                      {catalogLabel(attribute.name, locale)}{dimensionLabel(attribute.name, values)}
                    </legend>
                    <div className={hasSwatches
                      ? "grid grid-cols-3 gap-2 min-[360px]:grid-cols-4 sm:grid-cols-6 lg:grid-cols-5 xl:grid-cols-6"
                      : "flex flex-wrap gap-2"}>
                      {values.map(value => (
                        <label key={value} className="min-w-0 cursor-pointer">
                          <input name={`option-${index}`} type="radio" className="peer sr-only"
                            value={value} checked={selectedAttrs[attribute.name] === value} onChange={() => choose(value)} />
                          {hasSwatches ? (
                            <span className="flex h-full min-h-14 flex-col items-center justify-center gap-1 rounded-xl border border-border bg-surface px-1 py-1.5 text-center text-xs font-medium leading-tight text-text-main [overflow-wrap:anywhere] transition-colors hover:border-primary/70 peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:font-bold peer-checked:ring-1 peer-checked:ring-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2">
                              {Object.hasOwn(attribute.swatches, value) && (
                                <span aria-hidden className="h-6 w-full max-w-14 rounded-md border border-text-main/10 shadow-inner"
                                  style={{ backgroundColor: attribute.swatches[value] }} />
                              )}
                              {catalogLabel(value, locale)}
                            </span>
                          ) : (
                            <span className="inline-flex min-h-11 items-center rounded-[var(--radius)] border border-border bg-surface px-3 py-2 text-sm font-semibold text-text-muted transition-colors hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2">
                              {catalogLabel(value, locale)}
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                    {hasSwatches && selectedPhoto && selectedAttrs[attribute.name] && (
                      <a href="#product-gallery" className="mt-3 flex min-h-12 items-center gap-3 rounded-xl bg-surface-muted pr-2 text-sm font-semibold text-primary lg:hidden">
                        <Image key={selectedPhoto.url} src={selectedPhoto.url} width={56} height={56} alt="" className="size-14 rounded-lg object-contain" />
                        <span>{storefrontText(locale, "Seçimi gör · ", "View selection · ")}{catalogLabel(selectedAttrs[attribute.name], locale)}</span>
                      </a>
                    )}
                  </fieldset>
                );
              })}
              {selectable && references.length > 1 && (
                <fieldset className="space-y-3">
                  <legend className="text-sm font-bold uppercase tracking-wider text-text-main">
                    {storefrontText(locale, "Sipariş kodu", "Order reference")}
                  </legend>
                  <p className="text-sm text-text-muted">
                    {storefrontText(locale, "Katalogda bu seçim için birden fazla referans var. Sipariş kodunu seçebilirsiniz.", "Several references share these options. Select the code for your order.")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {references.map(code => (
                      <button key={code} type="button" aria-pressed={code === reference} onClick={() => updateSelection(rows.find(row => codeKey(row.sku) === codeKey(code)))}
                        className="rounded-[var(--radius)] border border-border px-4 py-2 font-mono text-sm aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                        {code}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-border bg-surface-muted p-3 sm:p-4">
            {currentVariant && (
              <div className="mb-2 flex items-center gap-3">
                {selectedPhoto && (
                  <a href="#product-gallery" className="shrink-0 rounded-lg border border-border lg:hidden"
                    aria-label={storefrontText(locale, "Seçili fotoğrafı göster", "View selected photo")}>
                    <Image key={selectedPhoto.url} src={selectedPhoto.url} alt="" width={60} height={60}
                      className="size-[60px] rounded-lg object-contain" />
                  </a>
                )}
                <p aria-live="polite" className="min-w-0 text-sm leading-relaxed text-text-main [overflow-wrap:anywhere]">
                  <strong className="mr-2 font-mono text-sm text-primary sm:block">{selectedSku || (storefrontText(locale, "Seçiminiz", "Your selection"))}</strong>
                  {catalogLabel(currentVariant.title, locale)}
                </p>
              </div>
            )}
            {cartReady && editId && !editing && <p className="mb-3 text-sm">{storefrontText(locale, "Bu satır artık teklif sepetinizde değil.", "This line is no longer in your quote cart.")}</p>}
            <Button size="lg" className="min-h-12 w-full gap-2 rounded-xl px-3 text-base font-bold"
              disabled={!cartReady || !canAddToCart || Boolean(editId && !editing)} onClick={handleAddToCart}>
              <ShoppingCart className="size-5 shrink-0" />
              {editing ? (storefrontText(locale, "Seçimi güncelle", "Update selection")) : dictionary.product.addToQuoteCart}
            </Button>
          </div>
          <ProductSupport locale={locale} sku={selectedSku} />
        </div>
      </div>

      <Tabs id="product-information" tabIndex={-1} value={activeTab}
        onValueChange={chooseTab} className="w-full scroll-mt-24 focus:outline-none">
        <TabsList className="mb-5 h-auto w-full flex-wrap justify-start gap-1 rounded-none border-b border-border bg-transparent p-0 md:mb-8">
          <TabsTrigger
            value="description"
            className={headerTabs}
          >
            {dictionary.product.descriptionTab}
          </TabsTrigger>

          {Array.isArray(product.variants) && product.variants.length > 0 && (
            <TabsTrigger
              value="variants"
              className={headerTabs}
            >
              {dictionary.product.variantsTab}
            </TabsTrigger>
          )}

          {videoId && (
            <TabsTrigger
              value="video"
              className={headerTabs}
            >
              <PlayCircle className="h-5 w-5" />
              {dictionary.product.videoTab}
            </TabsTrigger>
          )}

          {((Array.isArray(product.publicDocs) && product.publicDocs.length > 0) ||
            (Array.isArray(product.protectedDocs) &&
              product.protectedDocs.length > 0)) && (
            <TabsTrigger
              value="docs"
              className={headerTabs}
            >
              <FileText className="h-5 w-5" />
              {dictionary.product.documentsTab}
            </TabsTrigger>
          )}
        </TabsList>

        {/* Keep the specs mounted for a jump from another tab and retain the expanded rows. */}
        <TabsContent value="description" forceMount hidden={activeTab !== "description"} className="max-w-none">
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-12">
            <div className="min-w-0 space-y-8 leading-relaxed text-text-muted lg:col-span-2">
              {product.description ? (
                <div className="prose max-w-none [overflow-wrap:anywhere] md:prose-lg [&_table]:block [&_table]:overflow-x-auto prose-headings:text-text-main prose-p:text-text-muted prose-a:text-primary prose-strong:text-text-main prose-blockquote:border-primary prose-blockquote:text-text-main prose-li:text-text-muted prose-img:rounded-2xl prose-img:border prose-img:border-border prose-table:w-full prose-table:border-collapse prose-th:bg-surface-muted prose-th:p-4 prose-th:text-text-main prose-td:border-b prose-td:border-border prose-td:p-4 prose-td:text-text-muted prose-code:rounded-lg prose-code:bg-surface-muted prose-code:px-2.5 prose-code:py-1 prose-code:font-mono prose-code:text-sm prose-code:font-bold prose-code:text-text-muted prose-code:before:hidden prose-code:after:hidden hover:prose-a:text-primary/80">
                  {typeof product.description === "string" ? (
                    <ReactMarkdown
                      urlTransform={(url, key) => defaultUrlTransform(key === "href" ? localizeInternalHref(url, locale) : url)}
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeRaw, rehypeSanitize]}
                    >
                      {product.description}
                    </ReactMarkdown>
                  ) : (
                    <div className="rounded-xl border border-warning/25 bg-warning/10 p-4 text-warning">
                      {dictionary.product.legacyDescriptionWarning}
                    </div>
                  )}
                </div>
              ) : (
                <p className="italic text-text-muted">
                  {dictionary.product.noDescription}
                </p>
              )}

              {(logisticsPosition === "below" ||
                logisticsPosition === "both") && (
                <div className="mt-16 space-y-12 border-t border-border pt-10">
                  <NetDimensions mode="wide" product={product} />
                  <PackagingTable mode="wide" product={product} />
                </div>
              )}
            </div>

            <div className="order-first min-w-0 space-y-6 empty:hidden lg:order-last">
              {hasSpecs && <ProductFacts facts={product.specs} locale={locale} />}
              {(logisticsPosition === "sidebar" ||
                logisticsPosition === "both") && (
                <>
                  <NetDimensions mode="sidebar" product={product} />
                  <PackagingTable mode="sidebar" product={product} />
                </>
              )}
            </div>
          </div>
        </TabsContent>

        {Array.isArray(product.variants) && product.variants.length > 0 && (
          <TabsContent value="variants">
            <VariantBrowser rows={rows} selected={currentVariant} initialQuery={ambiguous ? sku : ""}
              select={row => updateSelection(row, undefined, true)} />
          </TabsContent>
        )}

        {videoId && (
          <TabsContent value="video" className="pt-4">
            <div className="mx-auto max-w-4xl">
              <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-surface-inverse shadow-xl">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${videoId}?rel=0`}
                  title={`${product.title} ${dictionary.product.promoVideoSuffix}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            </div>
          </TabsContent>
        )}

        <TabsContent value="docs" className="pt-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {!!product.publicDocs?.length && <div className="space-y-4">
              <h3 className="flex items-center gap-2 font-bold italic text-text-main">
                <Info className="h-5 w-5 text-primary" />
                {dictionary.product.promotionalMaterials}
              </h3>
              {product.publicDocs?.map((document: any, index: number) => {
                const fileUrl =
                  typeof document.file === "object" ? document.file?.url : null;

                if (!fileUrl) return null;

                return (
                  <a
                    key={document.id || index}
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-2xl border border-border bg-surface-muted p-4 transition-all hover:border-primary"
                  >
                    <span className="font-medium text-text-muted">
                      {catalogLabel(document.label, locale)}
                    </span>
                    <span className="text-sm font-bold text-primary">{dictionary.common.download}</span>
                  </a>
                );
              })}
            </div>}

            {!!product.protectedDocs?.length && <div className="space-y-4">
              <h3 className="flex items-center gap-2 font-bold italic text-text-main">
                <Award className="h-5 w-5 text-primary" />
                {dictionary.product.technicalDocumentation}
              </h3>
              {product.protectedDocs?.map((document: any, index: number) => (
                <div
                  key={document.id || index}
                  className="rounded-2xl border-2 border-dashed border-border bg-surface p-4"
                >
                  <p className="mb-3 font-bold text-text-main">
                    {catalogLabel(document.label, locale)}
                  </p>
                  <div className="relative flex gap-2">
                    <input
                      type="text"
                      value={manualCode}
                      placeholder={dictionary.product.accessCodePlaceholder}
                      className="flex-1 rounded-xl border border-border bg-background px-3 py-2 text-sm text-text-main outline-none placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
                      onChange={(event) => setManualCode(event.target.value)}
                    />
                    <Button
                      size="sm"
                      onClick={() =>
                        void verifyDocument(document.label, manualCode)
                      }
                      disabled={isVerifying || !manualCode.trim()}
                    >
                      {isVerifying ? "..." : dictionary.product.access}
                    </Button>
                  </div>
                  <p className="mt-2 text-[10px] italic text-text-muted">
                    {dictionary.product.accessLogged}
                  </p>
                </div>
              ))}
            </div>}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
