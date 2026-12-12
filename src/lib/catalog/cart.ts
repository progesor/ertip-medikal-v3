import type { CartItem } from "@/types";

export function cartIdentity(item: Pick<CartItem, "id" | "combinationKey" | "sku">) {
  return JSON.stringify([item.id, item.combinationKey || "", item.sku]);
}

export function upsertCart(
  cart: CartItem[],
  item: Omit<CartItem, "quantity">,
  replace?: CartItem,
): CartItem[] {
  const from = replace && replace.id === item.id ? cart.findIndex(row => cartIdentity(row) === cartIdentity(replace)) : -1;
  if (replace && from < 0) return cart;
  const quantity = cart[from]?.quantity ?? 1;
  const index = cart.findIndex(row => cartIdentity(row) === cartIdentity(item));
  if (index === -1) {
    if (from === -1) return [...cart, { ...item, quantity }];
    return cart.map((row, i) => i === from ? { ...item, quantity } : row);
  }
  return cart.map((row, i) => i !== index ? row : {
    ...row, ...item,
    ...((row.localizedIdentity || item.localizedIdentity) && {
      localizedIdentity: { ...row.localizedIdentity, ...item.localizedIdentity },
    }),
    quantity: from === index ? quantity : row.quantity + quantity,
  }).filter((_, i) => from === index || i !== from);
}
