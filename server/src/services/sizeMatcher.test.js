import test from "node:test";
import assert from "node:assert/strict";
import { chartCategoryFor, matchSize } from "./sizeMatcher.js";

const shirtSizes = [
  { sizeLabel: "S", chestMin: 80, chestMax: 88 },
  { sizeLabel: "M", chestMin: 92, chestMax: 100 },
  { sizeLabel: "L", chestMin: 104, chestMax: 112 },
];

test("maps women's shirt comparisons to top charts", () => {
  assert.equal(chartCategoryFor("shirt", "women"), "top");
  assert.equal(chartCategoryFor("shirt", "men"), "shirt");
  assert.equal(chartCategoryFor("jeans", "women"), "jeans");
});

test("returns the size whose measurement range contains the user", () => {
  const result = matchSize({ chest: 95 }, shirtSizes, "shirt");
  assert.equal(result.recommendedSize, "M");
  assert.equal(result.fit, "exact");
});

test("recommends the larger size for a measurement between chart ranges", () => {
  const result = matchSize({ chest: 90 }, shirtSizes, "shirt");
  assert.equal(result.recommendedSize, "M");
  assert.equal(result.fit, "between");
});

test("uses waist and hip together for jeans and sizes up when they span sizes", () => {
  const jeansSizes = [
    { sizeLabel: "28", waistMin: 70, waistMax: 76, hipMin: 88, hipMax: 94 },
    { sizeLabel: "30", waistMin: 76, waistMax: 82, hipMin: 94, hipMax: 100 },
    { sizeLabel: "32", waistMin: 82, waistMax: 88, hipMin: 100, hipMax: 106 },
  ];

  const result = matchSize({ waist: 80, hip: 101 }, jeansSizes, "jeans");
  assert.equal(result.recommendedSize, "32");
  assert.equal(result.fit, "between");
});

test("marks measurements outside the chart instead of calling them between sizes", () => {
  const result = matchSize({ chest: 120 }, shirtSizes, "shirt");
  assert.equal(result.recommendedSize, "L");
  assert.equal(result.fit, "outside");
});

test("uses chest ranges for women's tops", () => {
  const result = matchSize(
    { chest: 94 },
    [{ sizeLabel: "M", chestMin: 90, chestMax: 96, waistMin: 72, waistMax: 77 }],
    "top",
  );
  assert.equal(result.recommendedSize, "M");
  assert.equal(result.fit, "exact");
});
