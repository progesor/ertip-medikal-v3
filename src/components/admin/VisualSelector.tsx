"use client";

import { FieldDescription, FieldLabel, useField, useTranslation } from "@payloadcms/ui";
import { getTranslation } from "@payloadcms/translations";
import { AlignCenter, AlignLeft, AlignRight, Check, LayoutTemplate, Sparkles } from "lucide-react";
import { useId } from "react";
import type { SelectFieldClientProps } from "payload";

function DesignIcon({ name, value }: { name: string; value: string }) {
  if (name === "background") return <i className="studio-sample" data-shade={value} />;
  if (name === "galleryLayout" || name === "pageDesign")
    return (
      <svg
        className="studio-layout"
        viewBox="0 0 64 38"
        width="64"
        height="38"
        fill="currentColor"
        aria-hidden
      >
        {name === "galleryLayout" && value === "auto" ? (
          <Sparkles x="18" y="6" width="26" height="26" />
        ) : name === "galleryLayout" ? (
          <>
            <rect
              opacity=".25"
              x="3"
              y="2"
              width={value === "right" ? 43 : 58}
              height={value === "right" ? 34 : 23}
              rx="4"
            />
            {[0, 1, 2].map((i) => (
              <rect
                key={i}
                x={value === "right" ? 49 : 6 + 18 * i}
                y={value === "right" ? 2 + 12 * i : 28}
                width={value === "right" ? 12 : 15}
                height={value === "right" ? 10 : 8}
                rx="2"
              />
            ))}
          </>
        ) : (
          <>
            <rect
              x="2"
              y="2"
              width="60"
              height="17"
              opacity={value === "standard" ? ".18" : ".7"}
              rx="3"
            />
            {value === "istanbul" && (
              <path
                d="M2 18 13 9 20 13 32 4 45 15 51 10 62 18"
                fill="none"
                stroke="white"
                strokeWidth="2"
              />
            )}
            <rect x="3" y="23" width={value === "standard" ? 58 : 25} height="13" rx="2" opacity=".3" />
            {value !== "standard" && (
              <path
                d="M32 25H60 M32 30H57 M32 35H51"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            )}
          </>
        )}
      </svg>
    );
  if (name === "imagePosition" || name === "mediaPosition")
    return (
      <svg width="20" height="17" viewBox="0 0 20 17" fill="currentColor" aria-hidden>
        <rect y="1" width="9" height="15" rx="2" opacity={value === "left" ? 1 : 0.25} />
        <rect x="11" y="1" width="9" height="15" rx="2" opacity={value === "right" ? 1 : 0.25} />
      </svg>
    );
  const Icon =
    value === "left" ? "left" : value === "right" ? "right" : value === "center" ? "center" : "auto";
  const Glyph = { left: AlignLeft, right: AlignRight, center: AlignCenter, auto: LayoutTemplate }[Icon];
  return <Glyph size={17} />;
}

export function VisualSelector({ field, path: initialPath, readOnly }: SelectFieldClientProps) {
  const { path, value, setValue, showError, errorMessage, disabled } = useField<string>({
    potentiallyStalePath: initialPath,
  });
  const { i18n } = useTranslation();
  const id = useId();
  const big = ["galleryLayout", "pageDesign"].includes(field.name);
  const label = typeof field.label === "string" ? field.label : field.name;
  return (
    <div className="field-type studio-choices" data-visual={big} data-name={field.name}>
      <FieldLabel
        as="span"
        label={field.label}
        required={field.required}
        localized={field.localized}
        path={path}
      />
      <div role="radiogroup" aria-label={label}>
        {field.options.map((entry) => {
          const key = typeof entry === "string" ? entry : entry.value;
          const name = typeof entry === "string" ? entry : getTranslation(entry.label, i18n);
          return (
            <label key={key} data-active={key === value}>
              <input
                name={id}
                type="radio"
                value={key}
                onChange={() => setValue(key)}
                checked={value === key}
                disabled={readOnly || disabled}
              />
              <DesignIcon name={field.name} value={key} />
              <span>{name}</span>
              {big && key === value && <Check size={14} aria-hidden />}
            </label>
          );
        })}
      </div>
      {!field.required && field.admin?.isClearable !== false && value && (
        <button
          type="button"
          className="studio-reset"
          disabled={readOnly || disabled}
          onClick={() => setValue(null)}
        >
          Seçimi temizle
        </button>
      )}
      {showError && <span role="alert">{errorMessage}</span>}
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  );
}
