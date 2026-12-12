"use client";

import { useField, useFormFields } from "@payloadcms/ui";
import { useState } from "react";
import {
  colorKey, isColorAttribute, isHexColor, presentAttribute, readPalette, standardColors, type ColorMap,
} from "@/lib/catalog/finish-swatch";
import styles from "./PaletteEditor.module.css";

type Props = { path: string; readOnly?: boolean; shared: boolean; colors: ColorMap };

export function PaletteEditor({ path: initialPath, readOnly, shared, colors }: Props) {
  const { path, value, setValue, showError, errorMessage } = useField<ColorMap | null>({ potentiallyStalePath: initialPath });
  const parent = path.slice(0, path.lastIndexOf("."));
  const name = useFormFields(([fields]) => String(fields[parent + ".name"]?.value ?? ""));
  const values = useFormFields(([fields]) => String(fields[parent + ".values"]?.value ?? ""));
  const mode = useFormFields(([fields]) => fields[parent + ".swatchMode"]?.value ?? "auto");
  const [newName, setNewName] = useState("");
  const [newHex, setNewHex] = useState("#6996c3");

  if (!shared && (mode === "text" || (mode !== "color" && !isColorAttribute(name)))) return null;

  const overrides = readPalette(value);
  const keys = new Map(Object.keys(overrides).map(label => [colorKey(label), label]));
  const defaults = shared ? standardColors : presentAttribute({ name, values, swatchMode: "color" }, colors).swatches;
  const labels = shared ? [...Object.keys(defaults), ...Object.keys(overrides)] : values.split("-");
  const options = new Map<string, string>();
  for (const item of labels) {
    const label = item.trim();
    if (label && !options.has(colorKey(label))) options.set(colorKey(label), label);
  }

  function update(label: string, hex?: string) {
    const next = new Map(Object.entries(overrides));
    const original = keys.get(colorKey(label)) ?? label;
    if (hex) next.set(original, hex);
    else next.delete(original);
    setValue(next.size ? Object.fromEntries(next) : null);
  }

  const duplicate = options.has(colorKey(newName));
  const rows = <div className={styles.grid}>
    {[...options].map(([key, label]) => {
      const override = keys.get(key);
      const hex = override ? overrides[override] : Object.hasOwn(defaults, label) ? defaults[label] : undefined;
      return (
        <div key={key} className={styles.cell}>
          <label>
            <input type="color" value={hex ?? "#777777"} disabled={readOnly} aria-label={label + " rengini seç"}
              onChange={event => update(label, event.target.value)} />
            <strong>{label}</strong>
          </label>
          <input key={hex} className={styles.hex} aria-label={label + " renk kodu"} type="text" maxLength={7}
            title="#RRGGBB" pattern="#[0-9a-fA-F]{6}"
            defaultValue={hex ?? ""} placeholder="Metin" readOnly={readOnly} autoComplete="off"
            onChange={event => { if (isHexColor(event.target.value)) update(label, event.target.value); }}
            onBlur={event => { event.target.value = hex ?? ""; }} />
          {override && !readOnly && (
            <button type="button" onClick={() => update(label)} aria-label={label + " özel rengini kaldır"}>
              {shared && !Object.hasOwn(defaults, label) ? "Kaldır" : "Sıfırla"}
            </button>
          )}
        </div>
      );
    })}
  </div>;

  return (
    <div className={styles.panel}>
      <strong>{shared ? "Ortak varyasyon renkleri" : "Ürüne özel renkler"}</strong>
      <p>{shared
        ? "Renk adları tüm ürünlerde eşleşir. Ürüne özel bir ton seçtiğinizde o ton önceliklidir."
        : "Renk örneğine dokunun veya #RRGGBB kodu girin. Sıfırla ile ortak tona dönün. Rengi olmayan değerler yazıyla gösterilir."}</p>
      {shared ? (
        <details>
          <summary>Paleti düzenle ({options.size})</summary>
          {rows}
          {!readOnly && <div className={styles.add}>
            <input type="text" value={newName} onChange={event => setNewName(event.target.value)}
              aria-label="Yeni renk adı" placeholder="Yeni renk adı" maxLength={120} />
            <input type="color" value={newHex} aria-label="Yeni ton" onChange={event => setNewHex(event.target.value)} />
            <button type="button" disabled={!newName.trim() || duplicate}
              onClick={() => { update(newName.trim(), newHex); setNewName(""); }}>Renk ekle</button>
            {duplicate && <span role="status">Bu ad palette var.</span>}
          </div>}
        </details>
      ) : options.size ? rows : <p>Önce yukarıdaki değerleri girin.</p>}
      {!shared && !readOnly && keys.size > 1 && (
        <button type="button" onClick={() => setValue(null)}>Bu özellikteki tüm özel tonları sıfırla</button>
      )}
      {showError && <p role="alert">{errorMessage}</p>}
    </div>
  );
}
