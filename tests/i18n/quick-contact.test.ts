import assert from "node:assert/strict";
import test from "node:test";
import { quickContactPhones } from "../../src/lib/contact/phones";

test("a blank primary number inherits the locale's site phone independently of the second line", () => {
  assert.deepEqual(quickContactPhones({ phone: " ", secondPhone: " 020 1234 5678 " }, "+44 (20) 8765 4321"), [
    { text: "+44 (20) 8765 4321", href: "tel:+442087654321" },
    { text: "020 1234 5678", href: "tel:02012345678" },
  ]);
  assert.deepEqual(quickContactPhones({ phone: "123", secondPhone: " " }, "456"), [
    { text: "123", href: "tel:123" },
  ]);
});

test("empty, invalid and repeated quick contact links are omitted", () => {
  assert.deepEqual(quickContactPhones({ phone: "+", secondPhone: " " }), []);
  assert.deepEqual(quickContactPhones({ secondPhone: "+44 123" }, "+44 (123)"), [
    { text: "+44 (123)", href: "tel:+44123" },
  ]);
  assert.deepEqual(quickContactPhones({ secondPhone: "456" }), [
    { text: "456", href: "tel:456" },
  ]);
});
