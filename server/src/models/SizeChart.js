import mongoose from "mongoose";

const measurementNames = ["chest", "waist", "hip"];
const measurementFields = Object.fromEntries(
  measurementNames.flatMap((measurement) => [
    [`${measurement}Min`, { type: Number, min: 0 }],
    [`${measurement}Max`, { type: Number, min: 0 }],
  ]),
);

const sizeChartSchema = new mongoose.Schema(
  {
    brand: { type: mongoose.Schema.Types.ObjectId, ref: "Brand", required: true },
    gender: { type: String, enum: ["men", "women", "boys", "girls"], required: true },
    category: { type: String, enum: ["shirt", "top", "jeans"], required: true },
    sizeLabel: { type: String, required: true, trim: true, maxlength: 20 },
    ...measurementFields,
    isPlaceholder: { type: Boolean, default: false },
    sourceNote: { type: String, trim: true, maxlength: 300 },
  },
  { timestamps: true },
);

sizeChartSchema.pre("validate", function validateMeasurementRanges() {
  const requiredMeasurements = this.category === "jeans" ? ["waist", "hip"] : ["chest"];
  for (const measurement of measurementNames) {
    const minKey = `${measurement}Min`;
    const maxKey = `${measurement}Max`;
    const min = this[minKey];
    const max = this[maxKey];
    const required = requiredMeasurements.includes(measurement);

    if (required && (min == null || max == null)) {
      this.invalidate(min == null ? minKey : maxKey, `${measurement} range is required`);
    } else if ((min == null) !== (max == null)) {
      this.invalidate(min == null ? minKey : maxKey, `${measurement} min and max must be provided together`);
    } else if (min != null && max != null && min >= max) {
      this.invalidate(maxKey, `${measurement} max must be greater than min`);
    }
  }
});

sizeChartSchema.index(
  { brand: 1, gender: 1, category: 1, sizeLabel: 1 },
  { unique: true },
);

const SizeChart = mongoose.model("SizeChart", sizeChartSchema);
export default SizeChart;
