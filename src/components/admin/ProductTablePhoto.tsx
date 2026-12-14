"use client";
import { useListRelationships } from "@payloadcms/ui";
import Image from "next/image";
import { Package } from "lucide-react";
import { useEffect } from "react";
import { thumbnail } from "./mediaPreview";

export function ProductTablePhoto({ src, id }: { src?: string; id?: number }) {
  const { documents, getRelationships } = useListRelationships();
  useEffect(() => {
    if (id && !src) getRelationships([{ relationTo: "media", value: id }]);
  }, [src, id, getRelationships]);
  const image = src || (id && thumbnail(documents.media?.[id]));
  return image ? (
    <Image alt="" width={42} height={42} src={image} unoptimized />
  ) : (
    <Package size={18} aria-hidden />
  );
}
