import assert from "node:assert/strict";
import test from "node:test";
import {
  arrange,
  categoryFilterIds,
  categoryOptions,
  orderedIds,
  orderPage,
  validReorder,
} from "../../src/lib/catalog/category-order";

test("category ranks survive global moves, other category edits and duplicate links", () => {
  const global = [98, 94, 99, 96, 97, 95];
  const parent = [94, 95, 96, 97, 98, 99];
  const stools = [99, 98, 97];
  assert.deepEqual(orderedIds(global, parent), parent);
  assert.deepEqual(orderedIds([...global].reverse(), parent), parent);
  assert.deepEqual(orderedIds([97, 98, 99, 97], stools), stools);
  assert.deepEqual(orderedIds(global, parent), parent);
  assert.deepEqual(
    orderedIds([98, 97, 99], [{ id: 96 }, { id: 97 }, 97, 98]),
    [97, 98, 99],
  );
  assert.deepEqual(global, [98, 94, 99, 96, 97, 95]);
});

test("unranked additions follow the saved rows regardless of global position", () => {
  assert.deepEqual(
    orderedIds([44, 10, 8, 4, 12], [10, 1, 4]),
    [10, 4, 8, 12, 44],
  );
  assert.deepEqual(orderedIds([44, 10, 12]), [10, 12, 44]);
  assert.deepEqual(orderedIds([], [2, 4]), []);
});

test("filtering and ranking happen before pagination, including the last page", () => {
  const ids = Array.from({ length: 43 }, (_, i) => i + 1);
  const ranked = orderedIds(ids, ids.slice().reverse());
  for (const limit of [12, 20]) {
    const first = orderPage(ranked, 1, limit);
    assert.equal(first.info.prevPage, null);
    assert.equal(first.info.nextPage, 2);
    const result: number[] = [];
    for (let n = 1; n <= first.info.totalPages; n++) {
      const page = orderPage(ranked, n, limit);
      assert.equal(page.info.totalDocs, 43);
      const docs = page.ids
        .slice()
        .reverse()
        .map((id) => ({ id }));
      result.push(...arrange(docs, page.ids).map((row) => row.id));
      if (n === first.info.totalPages) assert.equal(page.info.nextPage, null);
    }
    assert.deepEqual(result, ranked);
  }
  assert.deepEqual(
    orderPage(orderedIds([1, 2, 4, 14], ranked), 1, 3).ids,
    [14, 4, 2],
  );
  assert.equal(orderPage([], 1, 12).info.hasNextPage, false);
});

test("parent and child selection remain distinct with nested filters", () => {
  const tree = categoryOptions([
    { id: 3, title: "C", parent: 2 },
    { id: 1, title: "A" },
    { id: 2, title: "B", parent: { id: 1 } },
  ]);
  assert.deepEqual(
    tree.map((x) => x.ids),
    [[1, 2, 3], [2, 3], [3]],
  );
  assert.equal(tree[2].label, "A / B / C");
  assert.deepEqual(categoryFilterIds({ category: { in: "1,2,3" } }), [1, 2, 3]);
  assert.deepEqual(
    categoryFilterIds({
      and: [{ category: { in: [2, 3] } }, { _status: { equals: "published" } }],
    }),
    [2, 3],
  );
  assert.deepEqual(categoryFilterIds({ category: { in: "0,2" } }), []);
  assert.deepEqual(categoryFilterIds(), []);
});

test("only a complete permutation of current members can be saved", () => {
  const current = [1, 2, 3];
  assert.equal(validReorder([2, 3, 1], current), true);
  for (const bad of [
    [1, 1, 2],
    [1, 2],
    [1, 2, 3, 4],
    [1, 2, 4],
  ])
    assert.equal(validReorder(bad, current), false);
});
