import assert from "node:assert/strict";
import { breadcrumbCategory } from "../../src/lib/catalog/category-pages";
import test from "node:test";

import {
  crawlerRules,
  editorialTitle,
  publicMetadata,
  searchTitle,
} from "../../src/lib/seo/metadata";
import {
  breadcrumbSchema,
  homeSchema,
  serializeSchema,
} from "../../src/lib/seo/structured-data";
import { localizeInternalHref } from "../../src/lib/i18n/routing";

test("product breadcrumbs link to the specific group without losing CMS order", () => {
  const parent = { id: 1, title: "Punch", slug: "punches" };
  const child = { id: 2, title: "Manual", slug: "manual", parent };
  assert.equal(breadcrumbCategory([parent, child]), child);
  assert.equal(breadcrumbCategory([parent, { ...child, slug: "" }]), parent);
  assert.equal(breadcrumbCategory([12, 13]), undefined);
});

test("announce only the production sitemap and keep public media crawlable", () => {
  const production = crawlerRules("https://ertip.com");
  assert.equal(production.sitemap, "https://ertip.com/sitemap.xml");
  assert.equal(crawlerRules("https://ertip.progesor.net").sitemap, undefined);
  assert.equal(crawlerRules("http://localhost:3000").sitemap, undefined);
  assert.doesNotMatch(
    JSON.stringify(production.rules),
    /"\/api\/"|media\/file|image-delivery/,
  );
});

test("CMS titles, archive dates and shared metadata have a single localized brand", () => {
  assert.equal(searchTitle("Ertıp Crown FUE", "tr"), "Ertıp Crown FUE");
  assert.equal(searchTitle("Contact", "en"), "Contact | Ertıp Medical");
  assert.equal(
    editorialTitle("ICAAM Dubai", "icaam-dubai-2014"),
    "ICAAM Dubai 2014",
  );
  assert.equal(
    editorialTitle("ICAAM Dubai 2014", "icaam-dubai-2014"),
    "ICAAM Dubai 2014",
  );
  const post = publicMetadata({
    locale: "tr",
    title: "Etkinlikler",
    description: "Kongreler",
    image: "/poster.webp",
    alternates: { canonical: "/tr/news" },
  });
  assert.equal(post.openGraph?.url, "/tr/news");
  assert.equal(post.openGraph?.locale, "tr_TR");
  assert.equal(post.openGraph?.title, "Etkinlikler | Ertıp Medikal");
  assert.equal(post.twitter?.title, post.openGraph?.title);
});

test("breadcrumb URLs use the configured site and CMS strings cannot terminate JSON-LD", () => {
  const base = "https://ertip.com";
  const data = breadcrumbSchema(base, "tr", [
    { label: "Katalog", href: "/tr/products" },
    { label: "</script>" },
  ]);
  assert.equal(data.itemListElement[1].item, base + "/tr/products");
  assert.equal(data.itemListElement[2].position, 3);
  assert.equal(data.itemListElement[2].item, undefined);
  assert.ok(!serializeSchema(data).includes("<"));
  const graph = homeSchema(base, "en", {
    logo: "/logo.png",
    social: [
      { url: "https://example.org/" },
      { url: "javascript:alert(1)" },
      { url: "https://example.org/ertip" },
    ],
  })["@graph"];
  assert.ok("logo" in graph[0]);
  assert.equal(graph[0].logo, base + "/logo.png");
  assert.deepEqual(graph[0].sameAs, ["https://example.org/ertip"]);
  assert.equal(graph[0]["@id"], graph[1].publisher?.["@id"]);
});

test("legacy Turkish CMS references lead directly to the canonical product", () => {
  assert.equal(
    localizeInternalHref("/tr/urunler/xs-fue-motorize-punch?sku=a#size", "tr"),
    "/tr/products/xs-extra-safe-motorized-fue-punch?sku=a#size",
  );
  assert.equal(
    localizeInternalHref("https://example.org/file", "tr"),
    "https://example.org/file",
  );
});
