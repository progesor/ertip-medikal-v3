"use client";
import { TextField, useField, useFormFields } from "@payloadcms/ui";
import { useId, useState } from "react";
import { Check, Info, LockKeyhole, ShieldCheck, WandSparkles } from "lucide-react";
import type { JSONFieldClientProps, TextFieldClientProps } from "payload";
import {
  actions,
  actionLabel,
  allows,
  normalizeGrants,
  presets,
  resources,
  resourceGroups,
  type Action,
  type Grants,
  type Resource,
} from "@/access/rolePolicy";

export function RoleNameField(props: TextFieldClientProps) {
  const system = useFormFields(([fields]) => fields.systemKey?.value);
  return system === "editor" ? null : <TextField {...props} />;
}

export function RoleMatrix({ path, readOnly }: JSONFieldClientProps) {
  const { value, setValue, disabled, errorMessage, showError } = useField<Grants>({ path });
  const grants = normalizeGrants(value);
  const scope = useFormFields(([fields]) => fields.pageScope?.value);
  const system = useFormFields(([fields]) => fields.systemKey?.value);
  const [template, setTemplate] = useState("");
  const uid = useId();
  const locked = readOnly || disabled;
  function update(key: Resource, action: Action, enable: boolean) {
    const next = { ...grants };
    if (!enable && action === "read") delete next[key];
    else {
      const chosen = new Set(next[key] || []);
      if (enable) {
        chosen.add("read");
        chosen.add(action);
      } else chosen.delete(action);
      next[key] = [...chosen];
    }
    setValue(normalizeGrants(next));
  }
  function apply() {
    const preset = presets.find((x) => x.label === template);
    if (!preset) return;
    const next = normalizeGrants(preset.grants);
    if (scope === "selected" && next.pages) next.pages = next.pages.filter((x) => x !== "create");
    setValue(next);
    setTemplate("");
  }
  const canSee = resources.filter(({ key }) => allows({ grants }, key)).length;
  const canEdit = resources.filter(({ key }) => allows({ grants }, key, "update")).length;
  const canDelete = resources.filter(({ key }) => allows({ grants }, key, "delete")).length;
  return (
    <section className="rp-matrix" aria-label="İzinler">
      <div className="rp-head">
        <div className="rp-badge">
          <ShieldCheck size={25} />
        </div>
        <div>
          <h3>Rol izinleri</h3>
          <p aria-live="polite">
            {canSee} bölüm açık · {canEdit} düzenleme · {canDelete} silme
          </p>
        </div>
      </div>
      {system === "editor" && (
        <p className="rp-note">
          <Info size={16} />
          Bu rolün izinleri tüm İçerik Editörü hesapları için değişir.
        </p>
      )}
      {!locked && (
        <div className="rp-presets">
          <label htmlFor={uid}>
            <WandSparkles size={16} />
            Hazır izinler
          </label>
          <select id={uid} value={template} onChange={(e) => setTemplate(e.target.value)}>
            <option value="">Şablon seçin…</option>
            {presets.map((p) => (
              <option key={p.label} value={p.label}>
                {p.label}
              </option>
            ))}
          </select>
          <button type="button" disabled={!template} onClick={apply}>
            Uygula
          </button>
          {template && (
            <small>Uygula, aşağıdaki seçimleri değiştirir. Kaydetmeden kullanıcılar etkilenmez.</small>
          )}
        </div>
      )}
      <p className="rp-description">
        Bir işlem seçerseniz görme izni de açılır. Görme iznini kapatmak o satırdaki tüm izinleri
        kaldırır. Düzenleme ve ekleme, içeriği yayımlamayı da kapsar.
      </p>
      {resourceGroups.map((group) => (
        <div className="rp-group" key={group}>
          <div className="rp-row rp-columns">
            <h4>{group}</h4>
            {actions.map((a) => (
              <span key={a}>{actionLabel[a]}</span>
            ))}
          </div>
          {resources
            .filter((r) => r.group === group)
            .map((row) => {
              const chosen = grants[row.key];
              const unavailable = chosen && !allows({ grants }, row.key);
              return (
                <div
                  key={row.key}
                  className="rp-row"
                  data-enabled={Boolean(chosen)}
                  role="group"
                  aria-label={row.name}
                >
                  <span className="rp-name">{row.name}</span>
                  {actions.map((a) => {
                    const limited = row.key === "pages" && scope === "selected" && a === "create";
                    const supported = (row.actions as readonly Action[]).includes(a);
                    if (!supported || limited)
                      return (
                        <span
                          className="rp-na"
                          key={a}
                          title={
                            limited
                              ? "Seçili sayfa erişiminde yeni sayfa eklenemez"
                              : "Bu işlem kullanılamaz"
                          }
                        >
                          {limited ? <LockKeyhole size={14} /> : "—"}
                        </span>
                      );
                    return (
                      <label key={a} className="rp-option" data-delete={a === "delete"}>
                        <input
                          type="checkbox"
                          aria-label={row.name + " · " + actionLabel[a]}
                          disabled={locked}
                          checked={!!chosen?.includes(a)}
                          onChange={(e) => update(row.key, a, e.target.checked)}
                        />
                        <span>
                          <Check size={15} strokeWidth={3} />
                        </span>
                      </label>
                    );
                  })}
                  {unavailable && (
                    <small className="rp-warning">
                      {row.key === "review"
                        ? "İçerik kontrolünü açmak için Ürünler bölümünde görme izni verin."
                        : "Stüdyoyu açmak için katalog çalışmalarında ekleme ve düzenleme, ürünler, kategoriler, medya ve katalog dosyalarında görme izinleri gerekli."}
                    </small>
                  )}
                </div>
              );
            })}
        </div>
      ))}
      {showError && <p role="alert">{errorMessage}</p>}
      <div className="rp-end">
        <LockKeyhole size={17} />
        <span>
          Yöneticiye ayrılan izinler bu tablodan devredilemez. <strong>Sayfa erişimi</strong> alanında
          düzenlenebilecek sayfaları tek tek seçebilirsiniz.
        </span>
      </div>
    </section>
  );
}
