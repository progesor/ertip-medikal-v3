import { type MigrateUpArgs, sql } from "@payloadcms/db-postgres";

// Corrections from the first storefront review. Match the exact seeded text
// so independently edited CMS values and existing language rows stay intact.
export async function up({ db }: MigrateUpArgs) {
  const updates = async (tables: string[], fields: string[], changes: string[][]) => {
    for (const table of tables) for (const field of fields) {
      const column = sql.identifier(field);
      const patch = sql.join(changes.map(([locale, before, after]) =>
        sql`(${locale}::text, ${before}::text, ${after}::text)`), sql`, `);
      await db.execute(sql`UPDATE ${sql.identifier(table)} AS t SET ${column} = patch.replacement
        FROM (VALUES ${patch}) AS patch(lang, original, replacement)
        WHERE t._locale::text = patch.lang AND t.${column} = patch.original`);
    }
  };

  const groups = [
    ["pt-br", "Implantes DHI", "Implantadores DHI"],
    ["es", "Implantes DHI", "Implantadores DHI"],
    ["pt-br", "Lâminas safira", "Lâminas de safira"],
    ["es", "Sillas y mesas", "Sillones y mesas"],
  ];
  await updates(["categories_locales"], ["catalog_heading", "menu_label"], groups);
  await updates(["cat_showcase_tiles", "_cat_showcase_v_tiles"], ["title"], groups);
  await updates(["stage_items", "_stage_v_items"], ["title"], [["es", "FUE Corona", "Crown FUE"]]);
  await updates(["scene", "_scene_v"], ["film_label"], [["pt-br", "Assistir Crown", "Ver vídeo do Crown"]]);
  const contact = [["es", "Contácte a Ertıp Medical – Ventas y Soporte Técnico", "Contacto con Ertıp Medical – Ventas y asistencia técnica"]];
  await updates(["pages_locales"], ["meta_title"], contact);
  await updates(["_pages_v_locales"], ["version_meta_title"], contact);
  await updates(["products_specs", "_products_v_version_specs"], ["key", "value"], [
    ["pt-br", "Suporte de lâmina", "Porta-lâmina"],
    ["es", "Porta-herramienta", "Portacuchillas"],
    ["es", "Opciones de cabezales", "Opciones de pieza de mano"],
    ["es", "Cable del motor de mano", "Cable del motor de la pieza de mano"],
    ["pt-br", "Cabeça de peça de mão incluída", "Cabeçote da peça de mão incluído"],
    ["es", "Cabeza de mano incluida", "Cabezal de la pieza de mano incluido"],
    ["es", "Cabezal estándar", "Pieza de mano estándar"],
    ["pt-br", "Puntas de implantação projetadas para liberação do enxerto", "Pontas de implantação projetadas para liberar o enxerto"],
  ]);
}

export async function down(): Promise<void> {
  // Do not revert text now owned by CMS editors.
}
