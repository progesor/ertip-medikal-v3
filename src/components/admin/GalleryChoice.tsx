"use client";

import { useField, useFormFields, useRowLabel } from "@payloadcms/ui";
import { parseLegacyAttributes } from "@/lib/sku-engine/legacyPunch";

export function GalleryChoice({ path: initialPath, readOnly }: { path: string; readOnly?: boolean }) {
  const { path, value, setValue, showError, errorMessage } =
    useField<string>({ potentiallyStalePath: initialPath });
  const first = useFormFields(([fields]) => String(fields.galleryAttribute?.value || ""));
  const second = useFormFields(([fields]) => String(fields.galleryAttribute2?.value || ""));
  const attributes = useFormFields(([fields]) => parseLegacyAttributes(
    Object.keys(fields).filter(k => /^attributes\.\d+\.name$/.test(k)).map(k => ({
      name: fields[k]?.value, values: fields[k.slice(0, -4) + "values"]?.value,
    })),
  ));
  const chooseName = path === "galleryAttribute" || path === "galleryAttribute2";
  const secondary = path === "galleryAttribute2" || path.endsWith(".secondaryValue");
  const attribute = secondary ? second : first;
  const options = chooseName
    ? attributes.map(a => a.name).filter(name => !secondary || name !== first)
    : attributes.find(a => a.name === attribute)?.values ?? [];
  const stale = value && !options.includes(value);
  const prompt = !attributes.length ? "Önce ürün özelliklerini ekleyin" :
    chooseName && secondary ? "Tek özellik kullan" : "Seçin";
  return (
    <div className="field-type text" style={{ flex: 1, minWidth: 0 }}>
      <label className="field-label" htmlFor={path}>
        {chooseName ? secondary ? "İkinci özellik (isteğe bağlı)" : "Birinci özellik" : attribute || "Değer"}
      </label>
      <select id={path} value={value || ""} disabled={readOnly || !options.length && !value}
        onChange={event => setValue(event.target.value)} aria-invalid={!!stale || showError}
        style={{ width: "100%", minHeight: 40, paddingInline: 10, color: "var(--theme-text)",
          border: "1px solid var(--theme-elevation-200)", borderRadius: 4, background: "var(--theme-input-bg)" }}>
        <option value="">{prompt}</option>
        {stale && <option disabled value={value}>{value} (artık listede yok)</option>}
        {Array.from(new Set(options)).map(name => <option key={name} value={name}>{name}</option>)}
      </select>
      {showError && <span role="alert">{errorMessage}</span>}
    </div>
  );
}

export function GalleryRow() {
  const { data, rowNumber } = useRowLabel<{
    primaryValue?: string; secondaryValue?: string; images?: unknown[]; label?: string; title?: string; enabled?: boolean;
  }>();
  const paired = useFormFields(([fields]) => Boolean(fields.galleryAttribute2?.value));
  const group = [data?.primaryValue, paired && data?.secondaryValue].filter(Boolean).join(" / ");
  return <span className="ertip-row-label">
    {group || data?.label || data?.title || `Satır ${(rowNumber ?? 0) + 1}`}
    {data?.enabled === false && <small>Gizli</small>}
    {group && <small>{data?.images?.length || 0} fotoğraf</small>}
  </span>;
}
