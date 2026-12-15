"use client";

import { toast, useListQuery } from "@payloadcms/ui";
import { ArrowUpDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { categoryFilterIds } from "@/lib/catalog/category-order";
import { CategoryOrderDialog } from "./CategoryOrderDialog";

type CategoryOption = { label: string; ids: number[] };

export function ProductCategorySelect({
  options,
  canSort,
}: {
  options: CategoryOption[];
  canSort: boolean;
}) {
  const { query, refineListData } = useListQuery();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const where = query.where || {};
  const [id] = categoryFilterIds(where);
  const selected = options.find((option) => option.ids[0] === id);

  function chooseCategory(value: string) {
    const nextWhere = { ...where };
    if (value) nextWhere.category = { in: value.split(",").map(Number) };
    else delete nextWhere.category;
    void refineListData({ where: nextWhere, page: 1, sort: "_order" });
  }

  return (
    <div className="ertip-catalog-tools" data-category-order={id || undefined}>
      <label>
        Ürün kategorisi
        <select
          value={selected?.ids.join(",") ?? ""}
          onChange={(event) => chooseCategory(event.target.value)}
        >
          <option value="">Tüm ürünler</option>
          {options.map(({ label, ids }) => (
            <option key={ids[0]} value={ids.join(",")}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {selected && canSort && (
        <button
          type="button"
          className="ep-order-action"
          onClick={() => setEditing(true)}
        >
          <ArrowUpDown size={16} /> Kategori sırasını düzenle
        </button>
      )}
      <small>
        {selected
          ? "Bu kategorinin sırası genel listeden ve diğer kategorilerden bağımsızdır."
          : "Genel sıralamayı değiştirdiğinizde kategorilerin sırası korunur."}
      </small>
      {selected && editing && canSort && (
        <CategoryOrderDialog
          key={id}
          id={id}
          label={selected.label}
          onDismiss={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            toast.success("Kategori sırası kaydedildi.");
            if (
              (query.page || 1) !== 1 ||
              (query.sort && query.sort !== "_order")
            )
              chooseCategory(selected.ids.join(","));
            else router.refresh();
          }}
        />
      )}
    </div>
  );
}
