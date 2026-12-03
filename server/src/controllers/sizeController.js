import Brand from "../models/Brand.js";
import SizeChart from "../models/SizeChart.js";
import User from "../models/User.js";
import { matchSize, measurementsByCategory } from "../services/sizeMatcher.js";

const genders = new Set(["men", "women", "boys", "girls"]);

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function recommendSize(request, response, next) {
  try {
    const brandName = typeof request.query.brand === "string" ? request.query.brand.trim() : "";
    const { gender, category } = request.query;
    if (
      !brandName ||
      !genders.has(gender) ||
      !Object.hasOwn(measurementsByCategory, category)
    ) {
      return response.status(400).json({
        message: "Provide brand, gender (men/women/boys/girls), and category (shirt/top/jeans)",
      });
    }

    const [brand, user] = await Promise.all([
      Brand.findOne({
        name: { $regex: `^${escapeRegex(brandName)}$`, $options: "i" },
        active: true,
      }),
      User.findById(request.userId).select("chest waist hip"),
    ]);
    if (!brand) {
      return response.status(404).json({ message: "Brand was not found" });
    }
    if (!user) {
      return response.status(401).json({ message: "This account no longer exists" });
    }

    const requiredMeasurements = measurementsByCategory[category];
    const missingMeasurements = requiredMeasurements.filter(
      (measurement) => !Number.isFinite(user[measurement]),
    );
    if (missingMeasurements.length > 0) {
      return response.status(400).json({
        message: `Add your ${missingMeasurements.join(" and ")} measurement${missingMeasurements.length > 1 ? "s" : ""} in your profile first`,
      });
    }

    const sortField = category === "jeans" ? "waistMin" : "chestMin";
    const sizes = await SizeChart.find({ brand: brand._id, gender, category })
      .sort({ [sortField]: 1, sizeLabel: 1 })
      .lean();
    if (sizes.length === 0) {
      return response.status(404).json({
        message: `No ${gender} ${category} size chart is available for ${brand.name}`,
      });
    }

    const measurements = Object.fromEntries(
      requiredMeasurements.map((measurement) => [measurement, user[measurement]]),
    );
    const match = matchSize(measurements, sizes, category);
    const isPlaceholder = sizes.some((size) => size.isPlaceholder);
    return response.json({
      brand: brand.name,
      gender,
      category,
      ...match,
      isPlaceholder,
      sourceNote: isPlaceholder ? sizes.find((size) => size.sourceNote)?.sourceNote : undefined,
    });
  } catch (error) {
    return next(error);
  }
}
