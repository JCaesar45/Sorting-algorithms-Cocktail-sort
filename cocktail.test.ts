import { test } from "node:test";
import assert from "node:assert/strict";
import { cocktailSort } from "../api/sorter.js";

const numeric = (a: number, b: number) => a - b;

test("sorts the reference examples", () => {
  const cases: Array<[number[], number[]]> = [
    [[25, 32, 12, 7, 20], [7, 12, 20, 25, 32]],
    [[38, 45, 35, 8, 13], [8, 13, 35, 38, 45]],
    [[43, 36, 20, 34, 24], [20, 24, 34, 36, 43]],
    [[12, 33, 26, 18, 1, 16, 38], [1, 12, 16, 18, 26, 33, 38]],
    [[3, 39, 48, 16, 1, 4, 29], [1, 3, 4, 16, 29, 39, 48]],
  ];
  for (const [input, expected] of cases) {
    assert.deepEqual(cocktailSort(input).sorted, expected);
  }
});

test("handles empty, single, duplicate, negative and fractional inputs", () => {
  assert.deepEqual(cocktailSort([]).sorted, []);
  assert.deepEqual(cocktailSort([5]).sorted, [5]);
  assert.deepEqual(cocktailSort([2, 2, 1, 1, 3, 3]).sorted, [1, 1, 2, 2, 3, 3]);
  assert.deepEqual(cocktailSort([-3, 0, -10, 4.5]).sorted, [-10, -3, 0, 4.5]);
});

test("does not mutate the input", () => {
  const input = [3, 1, 2];
  cocktailSort(input);
  assert.deepEqual(input, [3, 1, 2]);
});

test("matches the built-in sort on random arrays", () => {
  for (let n = 0; n < 200; n++) {
    const len = Math.floor(Math.random() * 60);
    const input = Array.from({ length: len }, () => Math.floor(Math.random() * 100) - 50);
    assert.deepEqual(cocktailSort(input).sorted, [...input].sort(numeric));
  }
});

test("already sorted input needs one sweep and no swaps", () => {
  const r = cocktailSort([1, 2, 3, 4, 5]);
  assert.equal(r.swaps, 0);
  assert.equal(r.passes, 1);
  assert.equal(r.comparisons, 4);
});

test("a reversed array needs n(n-1)/2 swaps", () => {
  assert.equal(cocktailSort([5, 4, 3, 2, 1]).swaps, 10);
});

test("records steps only when asked", () => {
  assert.equal(cocktailSort([2, 1]).steps.length, 0);
  assert.deepEqual(cocktailSort([2, 1], true).steps, [
    { kind: "compare", i: 0, j: 1 },
    { kind: "swap", i: 0, j: 1 },
  ]);
});
