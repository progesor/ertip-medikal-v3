import { createHash } from "node:crypto";
import { type MigrateUpArgs, sql } from "@payloadcms/db-postgres";
import snapshot from "./20261214_155008_storefront_locales.json";
import content from "../data/localization/20261214.json";

type Row = Record<string, unknown>;
type Table = {
  name: string;
  columns: Record<string, { type: string }>;
  foreignKeys: Record<string, { columnsFrom: string[]; tableTo: string }>;
};
type Language = "pt-br" | "es";
const dictionary = content as Record<string, string[]>;
const digest = (text: string) => createHash("sha256").update(text.normalize("NFC").replaceAll("\r\n","\n")).digest("hex").slice(0, 32);
const rowId = (id: string, lang: Language) => digest(lang + "/" + id).slice(0, 24);
const keep = new Set(["id", "slug", "_path", "_uuid", "_parent_id", "path", "section_anchor", "block_name", "issuer", "address", "phone", "email", "contact_email", "contact_address", "contact_phone", "header_header_company_name", "map_url", "linkedin", "document_language", "document_group"]);

function translate(value: unknown, lang: Language, key: string): unknown {
  if (keep.has(key)) return value;
  if (typeof value === "string") {
    if (key === "url" || key.endsWith("_url") || key.endsWith("_href") || key === "link" || key === "button_link") {
      return value.replace(/^\/en(?=[/?#]|$)/, "/" + lang);
    }
    return dictionary[digest(value)]?.[lang === "pt-br" ? 0 : 1] ?? value;
  }
  if (Array.isArray(value)) return value.map(item => translate(item, lang, key));
  // Lexical structure, node metadata and inline formatting must stay intact.
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([field, child]) => [
      field, ["text","root","children","fields","url"].includes(field) ? translate(child, lang, field) : child,
    ]));
  }
  return value;
}

// Use the schema as it existed when these languages were introduced. Copy only
// localized rows, leaving SKUs, associations, publication states and logs intact.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  const tables: Table[] = Object.values(snapshot.tables).filter((t: Table) =>
    (t.columns._locale ?? t.columns.locale)?.type === "_locales",
  );
  const byName = new Map(tables.map(t => [t.name, t]));
  const parentOf = (table: Table) => Object.values(table.foreignKeys)
    .find(fk => ["parent_id", "_parent_id"].includes(fk.columnsFrom[0]))!.tableTo;
  const children = new Set(tables.map(parentOf));
  const languages: Language[] = ["pt-br", "es"];
  for (const lang of languages) {
    const ids = new Map<string, Map<unknown, unknown>>();
    async function copy(table: Table) {
      const {name, columns} = table;
      if (ids.has(name)) return;
      const parent = parentOf(table);
      if (byName.has(parent)) await copy(byName.get(parent)!);
      const parentIds = ids.get(parent);
      const mapped = new Map<unknown, unknown>();
      ids.set(name, mapped);
      if (parentIds && !parentIds.size) return;
      const field = columns._locale ? "_locale" : "locale";
      const parentKey = columns._parent_id ? "_parent_id" : "parent_id";
      const parentColumn = sql.identifier(parentKey);
      const relation = sql.identifier(name);
      const locale = sql.identifier(field);
      const allocate = children.has(name) && columns.id.type === "serial";
      const sequence = allocate ? sql`, nextval(pg_get_serial_sequence(${name}, 'id'))::integer AS new_id` : sql``;
      // Versions that precede the rollout remain historical snapshots. Seed the
      // current draft separately so that a subsequent CMS save keeps all languages.
      const version = ["_pages_v", "_products_v", "_news_v"].includes(parent)
        ? sql` AND source.${parentColumn} IN (SELECT id FROM ${sql.identifier(parent)} WHERE latest IS TRUE)`
        : parent === "_products_v_version_studio_details"
          ? sql` AND source._parent_id IN (SELECT d.id FROM _products_v_version_studio_details d JOIN _products_v v ON d._parent_id = v.id WHERE v.latest IS TRUE)`
          : sql``;
      const {rows} = await db.execute(sql`
        SELECT source.* ${sequence} FROM ${relation} source
        WHERE source.${locale} = 'en' ${version}
        AND NOT EXISTS (SELECT 1 FROM ${relation} dest WHERE dest.${locale} = ${lang}
          AND dest.${parentColumn} = source.${parentColumn})
      `);
      const batch: Row[] = [];
      for (const source of rows as Row[]) {
        if (parentIds && !parentIds.has(source[parentKey])) continue;
        const result: Row = {};
        for (const [column, value] of Object.entries(source)) {
          if (!columns[column]) continue;
          if (column === "id") {
            if (columns.id.type === "varchar") result.id = rowId(String(value), lang);
            else if (allocate) result.id = source.new_id;
          } else if (column === "_uuid" && typeof value === "string") result[column] = rowId(value, lang);
          else if (column === field) result[column] = lang;
          else if (column === parentKey) result[column] = parentIds?.get(value) ?? value;
          else if (["varchar", "text", "jsonb"].includes(columns[column].type)) {
            result[column] = translate(value, lang, column.replace(/^version_/, ""));
          } else result[column] = value;
        }
        if (children.has(name)) mapped.set(source.id, result.id);
        batch.push(result);
      }
      if (!batch.length) return;
      const keys = sql.join(Object.keys(batch[0]).map(column => sql.identifier(column)), sql`, `);
      for (let i = 0; i < batch.length; i += 250) {
        const json = JSON.stringify(batch.slice(i, i + 250));
        const inserted = await db.execute(sql`INSERT INTO ${relation} (${keys})
          SELECT ${keys} FROM jsonb_populate_recordset(NULL::${relation}, ${json}::jsonb) RETURNING id`);
        if (inserted.rows.length !== Math.min(batch.length - i, 250)) throw new Error("Incomplete locale copy: " + name);
      }
    }
    for (const table of tables) await copy(table);
  }
}

export async function down(): Promise<void> {
  throw new Error("Localized content may have been edited. Restore a pre-migration backup instead.");
}
