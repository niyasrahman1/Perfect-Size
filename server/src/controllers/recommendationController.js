import Brand from "../models/Brand.js";
import SizeChart from "../models/SizeChart.js";
import User from "../models/User.js";
import { chartCategoryFor, matchSize, measurementsByCategory } from "../services/sizeMatcher.js";

export async function getRecommendations(request, response, next) {
  try {
    const { category } = request.query;
    if (!Object.hasOwn(measurementsByCategory, category)) {
      return response.status(400).json({ message: "Category must be shirt or jeans" });
    }

    const user = await User.findById(request.userId).select("gender chest waist hip");
    if (!user) {
      return response.status(401).json({ message: "This account no longer exists" });
    }
    if (!user.gender) {
      return response.status(400).json({
        message: "Choose your sizing category in your profile before requesting size recommendations",
      });
    }

    const chartCategory = chartCategoryFor(category, user.gender);
    const requiredMeasurements = measurementsByCategory[chartCategory];
    const missingMeasurements = requiredMeasurements.filter(
      (measurement) => !Number.isFinite(user[measurement]),
    );
    if (missingMeasurements.length > 0) {
      return response.status(400).json({
        message: `Add your ${missingMeasurements.join(" and ")} measurement${missingMeasurements.length > 1 ? "s" : ""} in your profile first`,
      });
    }

    const [brands, chartRows] = await Promise.all([
      Brand.find({ active: true }).select("name slug").sort({ name: 1 }).lean(),
      SizeChart.find({ category: chartCategory, gender: user.gender })
        .populate("brand", "name slug")
        .lean(),
    ]);
    const chartsByBrand = new Map(
      chartRows
        .filter((chart) => chart.brand)
        .reduce((groups, chart) => {
          const brandId = chart.brand._id.toString();
          const group = groups.get(brandId) || [];
          group.push(chart);
          groups.set(brandId, group);
          return groups;
        }, new Map()),
    );
    const sortField = chartCategory === "jeans" ? "waistMin" : "chestMin";
    for (const sizes of chartsByBrand.values()) {
      sizes.sort((left, right) => left[sortField] - right[sortField]);
    }
    const profileMeasurements = Object.fromEntries(
      requiredMeasurements.map((measurement) => [measurement, user[measurement]]),
    );
    const results = brands.map((brand) => {
      const sizes = chartsByBrand.get(brand._id.toString());
      if (!sizes) {
        return {
          brand: { name: brand.name, slug: brand.slug },
          status: "chart_unavailable",
          message: "A size chart for this category is not available yet.",
        };
      }

      const match = matchSize(profileMeasurements, sizes, chartCategory);
      const matchedChartSize = sizes.find((size) => size.sizeLabel === match.recommendedSize);
      return {
        brand: { name: brand.name, slug: brand.slug },
        status: "matched",
        ...match,
        chartRanges: requiredMeasurements.map((measurement) => ({
          measurement,
          min: matchedChartSize[`${measurement}Min`],
          max: matchedChartSize[`${measurement}Max`],
        })),
        isPlaceholder: sizes.some((size) => size.isPlaceholder),
        sourceNote: sizes.find((size) => size.sourceNote)?.sourceNote,
      };
    });

    return response.json({ category: chartCategory, gender: user.gender, results });
  } catch (error) {
    return next(error);
  }
}
