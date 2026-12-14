import { serializeSchema } from "@/lib/seo/structured-data";

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeSchema(data) }}
    />
  );
}
