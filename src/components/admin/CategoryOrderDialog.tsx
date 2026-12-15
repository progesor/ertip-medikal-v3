"use client";

import {
  DraggableSortable,
  DraggableSortableItem,
  useLocale,
} from "@payloadcms/ui";
import { ArrowDown, ArrowUp, GripVertical, Package, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type {
  CategoryOrderRow,
  CategoryOrderState,
} from "@/types/categoryOrder";
import { useMediaThumbnails } from "./useMediaThumbnails";

export function CategoryOrderDialog({
  id,
  label,
  onDismiss,
  onSaved,
}: {
  id: number;
  label: string;
  onDismiss: () => void;
  onSaved: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { code } = useLocale();
  const url =
    "/api/products/category-order/" +
    id +
    "?locale=" +
    encodeURIComponent(code);
  const [original, setOriginal] = useState<CategoryOrderState>();
  const [rows, setRows] = useState<CategoryOrderRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const photo = useMediaThumbnails(original?.rows.map((r) => r.photo) || []);
  const changed = rows.some((r, i) => r.id !== original?.rows[i]?.id);

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const res = await fetch(url, {
        signal: controller.signal,
        cache: "no-store",
      });
      const result = await res.json();
      if (controller.signal.aborted) return;
      if (!res.ok || !Array.isArray(result.rows)) {
        setError(result.message || "Liste yüklenemedi.");
        return;
      }
      setOriginal(result);
      setRows(result.rows);
    }
    void load().catch(() => {
      if (!controller.signal.aborted)
        setError("Liste yüklenemedi. Bağlantınızı kontrol edin.");
    });
    return () => controller.abort();
  }, [url, refresh]);

  function move(from: number, to: number) {
    if (
      saving ||
      from === to ||
      from < 0 ||
      to < 0 ||
      to >= rows.length ||
      from >= rows.length
    )
      return;
    const next = rows.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    setRows(next);
  }
  async function save() {
    if (!original || saving || !changed) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Ertip-Order": "1" },
        body: JSON.stringify({
          revision: original.revision,
          ids: rows.map((r) => r.id),
        }),
      });
      if (!res.ok) {
        const result = await res.json();
        setError(result.message || "Sıra kaydedilemedi.");
        return;
      }
      onSaved();
    } catch {
      setError(
        "Sıra kaydedilemedi. Bağlantınızı kontrol edip yeniden deneyin.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <dialog
      className="ep-order"
      ref={dialog}
      aria-labelledby="ep-order-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onDismiss();
      }}
    >
      <header>
        <div>
          <small>
            Kategori sırası {original && "· " + rows.length + " yayındaki ürün"}
          </small>
          <h2 id="ep-order-title">{label}</h2>
        </div>
        <button
          type="button"
          aria-label="Kapat"
          disabled={saving}
          onClick={onDismiss}
        >
          <X size={19} />
        </button>
      </header>
      <p>
        Sürükleyerek veya oklarla sıralayın. Değişiklik yalnızca bu kategoride,
        tüm dillerde geçerli olur.
      </p>
      <div className="ep-order-list">
        {!original && !error && <p role="status">Ürünler yükleniyor…</p>}
        {original && !rows.length && <p>Bu kategoride yayında ürün yok.</p>}
        <DraggableSortable
          ids={rows.map((r) => String(r.id))}
          onDragEnd={({ moveFromIndex, moveToIndex }) =>
            move(moveFromIndex, moveToIndex)
          }
        >
          {rows.map((row, index) => {
            const src = photo(row.photo);
            return (
              <DraggableSortableItem
                id={String(row.id)}
                key={row.id}
                disabled={saving}
              >
                {({
                  attributes,
                  listeners,
                  isDragging,
                  transform,
                  transition,
                  setNodeRef,
                }) => (
                  <div
                    ref={setNodeRef}
                    className="ep-order-row"
                    data-dragging={isDragging || undefined}
                    style={{ transform, transition }}
                  >
                    <button
                      type="button"
                      {...attributes}
                      {...listeners}
                      className="ep-order-grip"
                      aria-label={row.title + " sırasını değiştir"}
                      disabled={saving}
                    >
                      <GripVertical size={18} />
                    </button>
                    <span>{index + 1}</span>
                    {src ? (
                      <Image
                        src={src}
                        alt=""
                        width={48}
                        height={40}
                        unoptimized
                      />
                    ) : (
                      <Package size={21} />
                    )}
                    <div>
                      <strong>{row.title}</strong>
                      {row.sku && <small>{row.sku}</small>}
                    </div>
                    <button
                      type="button"
                      aria-label={row.title + " yukarı"}
                      disabled={saving || !index}
                      onClick={() => move(index, index - 1)}
                    >
                      <ArrowUp size={17} />
                    </button>
                    <button
                      type="button"
                      aria-label={row.title + " aşağı"}
                      disabled={saving || index === rows.length - 1}
                      onClick={() => move(index, index + 1)}
                    >
                      <ArrowDown size={17} />
                    </button>
                  </div>
                )}
              </DraggableSortableItem>
            );
          })}
        </DraggableSortable>
      </div>
      {error && (
        <div role="alert">
          {error}{" "}
          <button
            type="button"
            onClick={() => {
              setError("");
              setRows([]);
              setOriginal(undefined);
              setRefresh((n) => n + 1);
            }}
          >
            Güncel listeyi yükle
          </button>
        </div>
      )}
      <footer>
        <button type="button" disabled={saving} onClick={onDismiss}>
          Vazgeç
        </button>
        <button
          type="button"
          className="ep-order-action"
          disabled={!changed || saving}
          onClick={save}
        >
          {saving ? "Kaydediliyor…" : "Sırayı kaydet"}
        </button>
      </footer>
    </dialog>
  );
}
