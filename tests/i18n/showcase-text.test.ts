import assert from "node:assert/strict";
import test from "node:test";
import { getUiTextDefaultValue, normalizeUiTextOverrides, uiTextOverrideSections } from "../../src/lib/i18n/uiTextOverrides";

test("showcase controls have two localized defaults and can be reset independently", () => {
  const group = uiTextOverrideSections.find(section => section.id === "showcase");
  assert.ok(group);
  for (const { key } of group.fields) {
    assert.ok(getUiTextDefaultValue("tr", key));
    assert.ok(getUiTextDefaultValue("en", key));
    assert.deepEqual(normalizeUiTextOverrides({ [key]: "  " }), {});
    assert.deepEqual(normalizeUiTextOverrides({ [key]: "  Yeni  " }), { [key]: "Yeni" });
  }
});
