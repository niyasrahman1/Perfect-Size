export const placeholderNote =
  "PLACEHOLDER DATA: verify against the brand's official size chart before use.";

export const brands = [
  { name: "Zara", slug: "zara", logo: "" },
  { name: "H&M", slug: "hm", logo: "" },
  { name: "Max", slug: "max", logo: "" },
  { name: "Pantaloons", slug: "pantaloons", logo: "" },
  { name: "Levi's", slug: "levis", logo: "" },
];

const menShirtBase = [
  { sizeLabel: "S", chestMin: 88, chestMax: 95, waistMin: 74, waistMax: 81 },
  { sizeLabel: "M", chestMin: 96, chestMax: 103, waistMin: 82, waistMax: 89 },
  { sizeLabel: "L", chestMin: 104, chestMax: 111, waistMin: 90, waistMax: 97 },
  { sizeLabel: "XL", chestMin: 112, chestMax: 119, waistMin: 98, waistMax: 105 },
];

const womenTopBase = [
  { sizeLabel: "XS", chestMin: 78, chestMax: 83, waistMin: 60, waistMax: 65, hipMin: 85, hipMax: 90 },
  { sizeLabel: "S", chestMin: 84, chestMax: 89, waistMin: 66, waistMax: 71, hipMin: 91, hipMax: 96 },
  { sizeLabel: "M", chestMin: 90, chestMax: 95, waistMin: 72, waistMax: 77, hipMin: 97, hipMax: 102 },
  { sizeLabel: "L", chestMin: 96, chestMax: 101, waistMin: 78, waistMax: 83, hipMin: 103, hipMax: 108 },
  { sizeLabel: "XL", chestMin: 102, chestMax: 107, waistMin: 84, waistMax: 89, hipMin: 109, hipMax: 114 },
];

const menJeansBase = [
  { sizeLabel: "28", waistMin: 71, waistMax: 74, hipMin: 90, hipMax: 94 },
  { sizeLabel: "30", waistMin: 75, waistMax: 79, hipMin: 95, hipMax: 99 },
  { sizeLabel: "32", waistMin: 80, waistMax: 84, hipMin: 100, hipMax: 104 },
  { sizeLabel: "34", waistMin: 85, waistMax: 89, hipMin: 105, hipMax: 109 },
  { sizeLabel: "36", waistMin: 90, waistMax: 94, hipMin: 110, hipMax: 114 },
];

const womenJeansBase = womenTopBase.map(
  ({ sizeLabel, waistMin, waistMax, hipMin, hipMax }) => ({
    sizeLabel,
    waistMin,
    waistMax,
    hipMin,
    hipMax,
  }),
);

const chartTemplates = [
  { gender: "men", category: "shirt", rows: menShirtBase },
  { gender: "women", category: "top", rows: womenTopBase },
  { gender: "men", category: "jeans", rows: menJeansBase },
  { gender: "women", category: "jeans", rows: womenJeansBase },
];

const brandShift = {
  Zara: -1,
  "H&M": 0,
  Max: 1,
  Pantaloons: 2,
  "Levi's": 0,
};

function shiftRow(row, amount) {
  return Object.fromEntries(
    Object.entries(row).map(([key, value]) => [
      key,
      key === "sizeLabel" ? value : value + amount,
    ]),
  );
}

export const sizeCharts = brands.flatMap((brand) =>
  chartTemplates.flatMap(({ gender, category, rows }) =>
    rows.map((row) => ({
      brand: brand.name,
      gender,
      category,
      ...shiftRow(row, brandShift[brand.name]),
      isPlaceholder: true,
      sourceNote: placeholderNote,
    })),
  ),
);
