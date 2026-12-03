import Brand from "../models/Brand.js";
import SizeChart from "../models/SizeChart.js";

const categoryMeasurements = {
  shirt: ["chest"],
  top: ["chest"],
  jeans: ["waist", "hip"],
};
const measurementNames = ["chest", "waist", "hip"];

export async function upsertSizeChart(request, response, next) {
  try {
    const { brandSlug, category, gender, sizes } = request.body || {};
    if (
      typeof brandSlug !== "string" ||
      !Object.hasOwn(categoryMeasurements, category) ||
      !["men", "women", "boys", "girls"].includes(gender) ||
      !Array.isArray(sizes) ||
      sizes.length === 0
    ) {
      return response.status(400).json({
        message: "Provide brandSlug, a valid category and gender, and at least one size",
      });
    }

    const brand = await Brand.findOne({
      slug: brandSlug.trim().toLowerCase(),
      active: true,
    });
    if (!brand) {
      return response.status(404).json({ message: "Active brand was not found" });
    }

    const labels = new Set();
    const normalizedSizes = [];
    for (const size of sizes) {
      if (!size || typeof size.sizeLabel !== "string" || !size.sizeLabel.trim()) {
        return response.status(400).json({ message: "Every size must have a sizeLabel" });
      }
      const sizeLabel = size.sizeLabel.trim();
      if (labels.has(sizeLabel.toLowerCase())) {
        return response.status(400).json({ message: "Size labels must be unique" });
      }
      labels.add(sizeLabel.toLowerCase());

      const normalizedSize = { sizeLabel, isPlaceholder: false };
      for (const measurement of measurementNames) {
        const minKey = `${measurement}Min`;
        const maxKey = `${measurement}Max`;
        const min = size[minKey];
        const max = size[maxKey];
        const required = categoryMeasurements[category].includes(measurement);

        if (min == null && max == null && !required) continue;
        if (
          typeof min !== "number" ||
          !Number.isFinite(min) ||
          typeof max !== "number" ||
          !Number.isFinite(max) ||
          min < 0 ||
          max <= min
        ) {
          return response.status(400).json({
            message: `${sizeLabel} needs valid ${minKey} and ${maxKey} ranges in centimeters`,
          });
        }
        normalizedSize[minKey] = min;
        normalizedSize[maxKey] = max;
      }
      normalizedSizes.push(normalizedSize);
    }

    for (const measurement of categoryMeasurements[category]) {
      const minKey = `${measurement}Min`;
      const maxKey = `${measurement}Max`;
      for (let index = 1; index < normalizedSizes.length; index += 1) {
        const previous = normalizedSizes[index - 1];
        const current = normalizedSizes[index];
        if (current[minKey] < previous[minKey]) {
          return response.status(400).json({
            message: "List sizes from smallest to largest",
          });
        }
        if (current[minKey] < previous[maxKey]) {
          return response.status(400).json({
            message: `${measurement} ranges must not overlap`,
          });
        }
      }
    }

    const chartFilter = { brand: brand._id, category, gender };
    await SizeChart.deleteMany(chartFilter);
    const charts = await SizeChart.insertMany(
      normalizedSizes.map((size) => ({ ...size, ...chartFilter })),
    );
    return response.status(201).json({ charts });
  } catch (error) {
    if (error.name === "ValidationError") {
      return response.status(400).json({ message: error.message });
    }
    return next(error);
  }
}
