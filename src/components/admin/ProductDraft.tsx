"use client";
import { useFormFields } from "@payloadcms/ui";
import { lazy, Suspense, useState } from "react";
import Image from "next/image";
import { ImageIcon, Monitor, Smartphone, X } from "lucide-react";
import { useMediaThumbnails } from "./useMediaThumbnails";
const StudioText = lazy(() => import("./StudioText"));

export function ProductDraft({ close }: { close: () => void }) {
  const [mobile, setMobile] = useState(false);
  const [index, setIndex] = useState(0);
  const details = useFormFields(([fields]) => {
    const text = (key: string) => String(fields[key]?.value || "");
    const gallery = (fields.gallery?.rows || []).map(
      (_, i) => fields["gallery." + i + ".image"]?.value,
    );
    const specs = (fields.specs?.rows || []).map((_, i) => [
      text("specs." + i + ".key"),
      text("specs." + i + ".value"),
    ]);
    return {
      title: text("title"),
      sku: text("sku"),
      summary: text("shortDescription"),
      description: text("description"),
      layout: text("galleryLayout"),
      specs,
      images: [fields.mainImage?.value, ...gallery].filter(Boolean),
    };
  });
  const photo = useMediaThumbnails(details.images);
  const selected = photo(details.images[index]);
  const right =
    !mobile &&
    (details.layout === "right" || (details.layout !== "bottom" && details.images.length >= 3));
  return (
    <>
      <header>
        <strong>Ürün ön izlemesi</strong>
        <div className="ep-segment">
          <button
            type="button"
            aria-label="Geniş ekran"
            aria-pressed={!mobile}
            onClick={() => setMobile(false)}
          >
            <Monitor size={17} />
          </button>
          <button
            type="button"
            aria-label="Telefon"
            aria-pressed={mobile}
            onClick={() => setMobile(true)}
          >
            <Smartphone size={17} />
          </button>
        </div>
        <button aria-label="Kapat" type="button" onClick={close}>
          <X size={20} />
        </button>
      </header>
      <p>
        Formdaki ana ürün ve galeri gösterilir. Varyantlar ve sayfadaki ek modüller bu özete dahil
        değildir.
      </p>
      <div className="ep-preview-scroller">
        <div data-mobile={mobile}>
          <div className="studio-sheet">
            <div className="studio-gallery" data-right={right}>
              <div>
                {selected ? (
                  <Image unoptimized src={selected} width={400} height={270} alt={details.title} />
                ) : (
                  <ImageIcon size={38} />
                )}
              </div>
              {details.images.length > 1 && (
                <nav aria-label="Galeri">
                  {details.images.map((img, i) => {
                    const url = photo(img);
                    return (
                      <button
                        type="button"
                        key={i}
                        aria-pressed={index === i}
                        aria-label={"Görsel " + (i + 1)}
                        onClick={() => setIndex(i)}
                      >
                        {url ? <Image src={url} width={52} height={40} alt="" unoptimized /> : i + 1}
                      </button>
                    );
                  })}
                </nav>
              )}
            </div>
            <div>
              {details.sku && <small>{details.sku}</small>}
              <h2>{details.title || "Ürün adı"}</h2>
              <p>{details.summary || "Kısa açıklama eklenmedi."}</p>
              {details.specs.length > 0 && (
                <dl>
                  {details.specs.map(([key, value], i) => (
                    <div key={i}>
                      <dt>{key}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {details.description && (
              <Suspense fallback={<p>Yükleniyor…</p>}>
                <StudioText text={details.description} />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
