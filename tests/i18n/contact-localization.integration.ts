// Run with Payload's CLI loader against a disposable, empty PostgreSQL database:
// CONTACT_TEST_DATABASE_URI=... payload run tests/i18n/contact-localization.integration.ts
import assert from "node:assert/strict";
import { getPayload, type Migration } from "payload";
import { postgresAdapter, sql } from "@payloadcms/db-postgres";

const uri = process.env.CONTACT_TEST_DATABASE_URI;
if (
  !uri ||
  !/^postgres(?:ql)?:\/\/[^/]+\/(ertip_contact_test)(?:\?|$)/.test(uri) ||
  !["127.0.0.1", "localhost", "[::1]"].includes(new URL(uri).hostname)
) {
  throw new Error("Use a disposable database named ertip_contact_test.");
}
process.env.DATABASE_URI = uri;
const { default: configPromise } = await import("../../src/payload.config");
const { migrations } = await import("../../src/migrations");
const config = await configPromise;
config.db = {
  ...postgresAdapter({ pool: { connectionString: uri }, push: false }),
  allowIDOnCreate: false,
  name: "postgres",
};
config.jobs.autoRun = [];
const payload = await getPayload({ config });

try {
  const existing = await payload.db.drizzle.execute(
    sql`SELECT to_regclass('public.site_settings') AS existing`,
  );
  assert.equal(existing.rows[0].existing, null, "Test database must be empty");
  const phoneMigration = migrations.findIndex(m => m.name === "20261210_100948_localized_contact_phones");
  assert.ok(phoneMigration > 0);
  await payload.db.migrate({
    migrations: migrations.slice(0, phoneMigration) as unknown as Migration[],
  });
  await payload.db.drizzle.execute(sql`
    INSERT INTO media (id, filename) VALUES (1, 'contact-test.svg');
    INSERT INTO media_locales (_parent_id, _locale, alt) VALUES (1, 'tr', 'Logo'), (1, 'en', 'Logo');
    INSERT INTO site_settings (id, general_site_logo_id, contact_email, contact_phone)
      VALUES (1, 1, 'legacy@example.test', '+90 212 000 00 00');
    INSERT INTO site_settings_locales (_parent_id, _locale, contact_address, floating_action_phone_number)
      VALUES (1, 'tr', 'Türkçe adres', '905550000001'), (1, 'en', 'English address', '445550000002');
  `);
  await payload.db.migrate({
    migrations: migrations as unknown as Migration[],
  });
  const settings = (locale: "tr" | "en") =>
    payload.findGlobal({
      slug: "site-settings",
      locale,
      fallbackLocale: false,
      depth: 0,
    });
  for (const locale of ["tr", "en"] as const) {
    const current = await settings(locale);
    assert.equal(current.contact?.phone, "+90 212 000 00 00");
    assert.equal(current.contact?.email, "legacy@example.test");
    assert.equal(
      current.contact?.address,
      locale === "tr" ? "Türkçe adres" : "English address",
    );
  }
  await payload.updateGlobal({
    slug: "site-settings",
    locale: "en",
    data: {
      contact: { phone: "+44 20 0000 0001", email: "english@example.test" },
      floatingAction: { phoneNumber: "447770000003" },
    },
  });
  assert.equal((await settings("tr")).contact?.phone, "+90 212 000 00 00");
  assert.equal((await settings("tr")).contact?.email, "legacy@example.test");
  assert.equal(
    (await settings("tr")).floatingAction?.phoneNumber,
    "905550000001",
  );
  assert.equal((await settings("en")).contact?.phone, "+44 20 0000 0001");
  await payload.updateGlobal({
    slug: "site-settings",
    locale: "tr",
    data: { contact: { phone: "+90 212 000 00 02" } },
  });
  assert.equal((await settings("en")).contact?.phone, "+44 20 0000 0001");
  await payload.updateGlobal({
    slug: "site-settings",
    locale: "en",
    data: { contact: { phone: "" } },
  });
  assert.ok(
    !(await settings("en")).contact?.phone,
    "Empty English phone must not fall back to Turkish",
  );

  const page = await payload.create({
    collection: "pages",
    locale: "tr",
    data: {
      title: "İletişim testi",
      slug: "contact-test",
      _status: "published",
      layout: [
        {
          blockType: "location",
          locations: [
            {
              title: "Türkiye",
              address: "İstanbul",
              phone: "+90 212 111 11 11",
            },
          ],
        },
        { blockType: "contactForm", quickContact: { phone: "" } },
      ],
    },
  });
  const readPage = (locale: "tr" | "en", draft = false) =>
    payload.findByID({
      collection: "pages",
      id: page.id,
      locale,
      fallbackLocale: false,
      depth: 0,
      draft,
    });
  await payload.update({
    collection: "pages",
    id: page.id,
    locale: "en",
    data: {
      title: "Contact test",
      slug: "contact-test",
      layout: [
        {
          blockType: "location",
          locations: [
            {
              title: "International",
              address: "London",
              phone: "+44 20 1111 1111",
              additionalPhones: [{ label: "Sales", phone: "+44 20 2222 2222" }],
            },
          ],
        },
        { blockType: "contactForm", quickContact: { phone: "+44 20 1111 1111", secondPhone: "+44 20 2222 2222" } },
      ],
    },
  });
  const turkish = await readPage("tr");
  const english = await readPage("en");
  assert.ok(turkish.layout?.length);
  assert.ok(english.layout?.length);
  assert.equal(turkish.layout[0].blockType, "location");
  assert.equal(english.layout[0].blockType, "location");
  assert.equal(english.layout[1].blockType, "contactForm");
  assert.equal(turkish.layout[1].blockType, "contactForm");
  assert.equal(english.layout[1].quickContact?.secondPhone, "+44 20 2222 2222");
  assert.ok(!turkish.layout[1].quickContact?.secondPhone);
  if (
    turkish.layout[0].blockType !== "location" ||
    english.layout[0].blockType !== "location"
  )
    throw new Error("Missing location");
  assert.equal(turkish.layout[0].locations?.[0].phone, "+90 212 111 11 11");
  assert.equal(
    turkish.layout[0].locations?.[0].additionalPhones?.length ?? 0,
    0,
  );
  assert.equal(
    english.layout[0].locations?.[0].additionalPhones?.[0].phone,
    "+44 20 2222 2222",
  );
  turkish.layout[0].locations![0].phone = "+90 212 444 44 44";
  turkish.layout[0].locations![0].additionalPhones = [
    { phone: "+90 212 555 55 55" },
  ];
  await payload.update({
    collection: "pages",
    id: page.id,
    locale: "tr",
    data: { layout: turkish.layout },
  });
  assert.deepEqual(
    (await readPage("en")).layout,
    english.layout,
    "Editing Turkish phones must preserve published English phones",
  );
  const updatedTurkish = await readPage("tr");
  const layout = structuredClone(english.layout);
  if (layout[0].blockType !== "location") throw new Error("Missing location");
  layout[0].locations![0].additionalPhones!.push({ phone: "+44 20 3333 3333" });
  assert.equal(layout[1].blockType, "contactForm");
  layout[1].quickContact = { secondPhone: "+44 20 3333 3333" };
  layout.reverse();
  await payload.update({
    collection: "pages",
    id: page.id,
    locale: "en",
    draft: true,
    data: { layout },
  });
  const draft = await readPage("en", true);
  assert.ok(draft.layout?.length);
  assert.equal(draft.layout[0].blockType, "contactForm");
  assert.equal(draft.layout[0].quickContact?.secondPhone, "+44 20 3333 3333");
  assert.equal(draft.layout[1].blockType, "location");
  assert.equal(draft.layout[1].locations?.[0].additionalPhones?.length, 2);
  assert.deepEqual((await readPage("en")).layout, english.layout);
  assert.deepEqual((await readPage("tr")).layout, updatedTurkish.layout);
  console.log(
    "PASS: migration preserves contact data; locale phones, email and WhatsApp are independent; multiple phones and drafts round-trip without changing Turkish.",
  );
} finally {
  await payload.destroy();
}
