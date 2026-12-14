export function createPhoneHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return;
  return `tel:${phone.trimStart().startsWith("+") ? "+" : ""}${digits}`;
}

export function quickContactPhones(
  contact?: { phone?: string | null; secondPhone?: string | null } | null,
  sitePhone?: string | null,
) {
  const primary = contact?.phone?.trim() || sitePhone?.trim();
  const secondary = contact?.secondPhone?.trim();
  const phones: { text: string; href: string }[] = [];
  for (const text of [primary, secondary]) {
    if (!text) continue;
    const href = createPhoneHref(text);
    if (href && !phones.some(phone => phone.href === href)) phones.push({ text, href });
  }
  return phones;
}
