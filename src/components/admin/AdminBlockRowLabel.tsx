"use client";

import Image from "next/image";
import { useFormFields, useRowLabel, SectionTitle } from "@payloadcms/ui";
import { blockInfo } from "@/lib/admin/blockLibrary";

export function AdminBlockRowLabel({ kind, readOnly = false }: { kind: string; readOnly?: boolean }) {
  const { path, rowNumber = 0 } = useRowLabel();
  const { label, url } = blockInfo(kind);
  const title = useFormFields(([fields]) => {
    for (const key of [
      "blockName",
      "title",
      "heading",
      "slides.0.title",
      "eyebrow",
      "items.0.title",
      "questions.0.question",
    ]) {
      const value = fields[path + "." + key]?.value;
      if (typeof value === "string" && value.trim()) return value;
    }
    return "";
  });
  return (
    <div className="studio-module-name">
      <span className="studio-number">{String(rowNumber + 1).padStart(2, "0")}</span>
      <Image src={url} width={75} height={50} alt="" unoptimized />
      <div className="studio-module-copy">
        <small>{label}</small>
        <strong>{title || "Yeni bölüm"}</strong>
      </div>
      <div className="studio-module-alias" title="Yalnızca panelde görünen bölüm adı">
        <label htmlFor={path + ".blockName"}>Paneldeki adı</label>
        <SectionTitle path={path + ".blockName"} readOnly={readOnly} />
      </div>
    </div>
  );
}
