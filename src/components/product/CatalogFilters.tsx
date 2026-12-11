"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

export function CatalogFilters({
  label,
  activeLabel,
  children,
}: {
  label: string;
  activeLabel?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="rounded-[var(--radius-xl)] border border-border/80 bg-surface">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={id}
        className="flex min-h-12 w-full items-center gap-2 px-4 py-3 text-left text-sm font-semibold text-text-main lg:hidden"
      >
        <SlidersHorizontal
          className="size-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 truncate">{activeLabel || label}</span>
        <ChevronDown
          className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      <div
        id={id}
        className={`${open ? "block" : "hidden"} border-t border-border p-3 lg:block lg:border-0 lg:p-4`}
      >
        {children}
      </div>
    </div>
  );
}
