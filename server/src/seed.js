import "dotenv/config";
import mongoose from "mongoose";
import Brand from "./models/Brand.js";
import SizeChart from "./models/SizeChart.js";
import { brands, sizeCharts } from "./data/sizeCharts.js";

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required in server/.env");
  }
  if (brands.length === 0 || sizeCharts.length === 0) {
    throw new Error("Refusing to clear brand data because the seed data is empty");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  try {
    await Brand.init();
    await SizeChart.init();

    const indexes = await SizeChart.collection.indexes();
    const oldChartIndex = indexes.find(
      (index) =>
        index.unique &&
        index.key.brand === 1 &&
        index.key.category === 1 &&
        index.key.gender === 1 &&
        index.key.sizeLabel === undefined,
    );
    if (oldChartIndex) {
      await SizeChart.collection.dropIndex(oldChartIndex.name);
    }

    const savedBrands = await Promise.all(
      brands.map(({ name, slug, logo }) =>
        Brand.findOneAndUpdate(
          { name },
          { $set: { slug }, $setOnInsert: { name, logo } },
          { new: true, upsert: true, runValidators: true },
        ),
      ),
    );
    const brandIds = new Map(savedBrands.map((brand) => [brand.name, brand._id]));
    const chartOperations = sizeCharts.map(({ brand, ...chart }) => ({
      updateOne: {
        filter: {
          brand: brandIds.get(brand),
          gender: chart.gender,
          category: chart.category,
          sizeLabel: chart.sizeLabel,
        },
        update: { $set: { ...chart, brand: brandIds.get(brand) } },
        upsert: true,
      },
    }));
    const chartResult = await SizeChart.bulkWrite(chartOperations);

    console.log(`Synchronized ${savedBrands.length} brands and ${sizeCharts.length} size rows.`);
    console.log(`Inserted ${chartResult.upsertedCount} missing chart rows.`);
    console.log("All seeded size rows are marked as placeholders; verify official charts before use.");
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error) => {
  console.error("Could not seed brand size charts:", error.message);
  process.exitCode = 1;
});
