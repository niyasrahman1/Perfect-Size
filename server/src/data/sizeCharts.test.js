import test from "node:test";
import assert from "node:assert/strict";
import { brands, sizeCharts } from "./sizeCharts.js";

test("includes the five requested brands and all four requested chart groups", () => {
  assert.deepEqual(
    brands.map((brand) => brand.name),
    ["Zara", "H&M", "Max", "Pantaloons", "Levi's"],
  );
  const groups = new Set(sizeCharts.map(({ gender, category }) => `${gender}:${category}`));
  assert.deepEqual(
    [...groups].sort(),
    ["men:jeans", "men:shirt", "women:jeans", "women:top"],
  );
});

test("marks every unverified range as a placeholder", () => {
  assert.ok(sizeCharts.length > 0);
  assert.ok(sizeCharts.every((chart) => chart.isPlaceholder === true));
  assert.ok(sizeCharts.every((chart) => chart.sourceNote.includes("PLACEHOLDER")));
});
