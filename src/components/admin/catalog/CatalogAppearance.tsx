"use client";

import type { CSSProperties } from "react";
import type { CatalogConfig } from "@/types/catalog";
import {
  catalogColorStyles,
  catalogPalettes,
  catalogColorVariables,
  catalogContrastColor,
  mixCatalogColor,
} from "@/lib/catalog/appearance";
import styles from "./CatalogAppearance.module.css";

export function CatalogAppearance({
  config,
  disabled,
  onChange,
}: {
  config: CatalogConfig;
  disabled: boolean;
  onChange: (patch: Partial<CatalogConfig>) => void;
}) {
  return (
    <section className={styles.appearance} aria-label="Katalog renk düzeni">
      <div>
        <h3>Rengin sayfadaki rolü</h3>
        <p>
          Yerleşim seçiminizden bağımsızdır. Seçtiğiniz kural bütün sayfalara
          uygulanır.
        </p>
      </div>
      <div
        className={styles.choices}
        style={
          catalogColorVariables(
            config.color,
            config.secondaryColor,
          ) as CSSProperties
        }
      >
        {catalogColorStyles.map((item) => (
          <button
            type="button"
            key={item.id}
            className={styles.choice}
            data-style={item.id}
            aria-pressed={config.colorStyle === item.id}
            disabled={disabled}
            onClick={() => onChange({ colorStyle: item.id })}
          >
            <span className={styles.sample} aria-hidden="true">
              <span className={styles.masthead} />
              <span className={styles.sampleGrid}>
                {[0, 1, 2, 3].map((i) => (
                  <span className={styles.sampleCard} key={i}>
                    <span className={styles.sampleTitle} />
                    <span className={styles.sampleImage} />
                    <span className={styles.sampleLine} />
                    <span className={styles.sampleLine} />
                  </span>
                ))}
              </span>
            </span>
            <strong>{item.title}</strong>
            <span className={styles.description}>{item.description}</span>
          </button>
        ))}
      </div>
      <h3>Renk paleti</h3>
      <div className={styles.palettes} aria-label="Hazır renk paletleri">
        {catalogPalettes.map((palette) => (
          <button
            type="button"
            key={palette.title}
            disabled={disabled}
            aria-pressed={
              config.color.toLowerCase() === palette.primary &&
              config.secondaryColor.toLowerCase() === palette.secondary
            }
            onClick={() =>
              onChange({
                color: palette.primary,
                secondaryColor: palette.secondary,
              })
            }
          >
            <span
              className={styles.swatch}
              style={{ background: palette.primary }}
              aria-hidden="true"
            />
            <span
              className={styles.swatch}
              style={{ background: palette.secondary }}
              aria-hidden="true"
            />
            {palette.title}
          </button>
        ))}
      </div>
      <div className={styles.colors}>
        <label>
          Ana renk
          <input
            type="color"
            value={config.color}
            disabled={disabled}
            onChange={(e) => onChange({ color: e.target.value })}
          />
        </label>
        <label>
          İkinci renk
          <input
            type="color"
            value={config.secondaryColor}
            disabled={disabled}
            onChange={(e) => onChange({ secondaryColor: e.target.value })}
          />
        </label>
      </div>
      <label>
        Kategori renkleri
        <select
          value={config.colorMode}
          disabled={disabled}
          onChange={(e) =>
            onChange({
              colorMode: e.target.value as CatalogConfig["colorMode"],
            })
          }
        >
          <option value="single">Tek palet · Bütün katalog</option>
          <option value="category">
            Kategoriye göre · Paletten farklı tonlar
          </option>
        </select>
      </label>
      <p>
        Kategori tonları bu iki renkten türetilir. Ürün kodlarının yazı rengi
        okunabilirlik için otomatik ayarlanır. Sayfa atölyesinde ayrı bir kural
        veya vurgu rengi seçebilirsiniz.
      </p>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          const background = mixCatalogColor(config.color, "#102030", 0.75);
          onChange({
            coverDesign: {
              ...config.coverDesign,
              background,
              foreground: catalogContrastColor(background),
            },
          });
        }}
      >
        Paleti kapak zeminine de uygula
      </button>
      <p>Kapaktaki başlık ve görsel konumları korunur.</p>
    </section>
  );
}
