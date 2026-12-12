"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function FooterMenu({ title, children, legal = false }: {
  title: string;
  children: ReactNode;
  legal?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <nav aria-label={title} className="border-t border-surface-inverse-foreground/15 md:border-0">
      <button type="button" aria-expanded={expanded} aria-controls={id}
        onClick={() => setExpanded(value => !value)}
        className="flex min-h-[3.25rem] w-full items-center justify-between gap-3 text-left text-sm font-semibold md:hidden">
        {title}
        <ChevronDown aria-hidden className={expanded ? "size-4 rotate-180" : "size-4"} />
      </button>
      {!legal && <h2 className="mb-3 hidden text-base font-semibold md:block">{title}</h2>}
      <div id={id} className={expanded ? "pb-3 md:pb-0" : "hidden md:block"}>{children}</div>
    </nav>
  );
}
