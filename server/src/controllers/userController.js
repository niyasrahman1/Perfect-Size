import User from "../models/User.js";
import { serializeUser } from "../utils/serializeUser.js";

const profileFields = new Set(["gender", "height", "weight", "chest", "waist", "hip"]);
const measurementLimits = {
  height: [80, 260],
  weight: [20, 400],
  chest: [30, 250],
  waist: [30, 250],
  hip: [30, 250],
};

export async function updateProfile(request, response, next) {
  try {
    const body = request.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return response.status(400).json({ message: "Send profile fields as a JSON object" });
    }

    const entries = Object.entries(body);
    if (entries.length === 0 || entries.some(([field]) => !profileFields.has(field))) {
      return response.status(400).json({ message: "Send one or more valid profile fields" });
    }

    const updates = {};
    for (const [field, value] of entries) {
      if (field === "gender") {
        if (value !== null && value !== "" && !["men", "women"].includes(value)) {
          return response.status(400).json({ message: "Gender must be men or women" });
        }
        updates.gender = value === "" ? null : value;
        continue;
      }

      if (value === null || value === "") {
        updates[field] = null;
        continue;
      }

      const [minimum, maximum] = measurementLimits[field];
      if (typeof value !== "number" || !Number.isFinite(value) || value < minimum || value > maximum) {
        return response.status(400).json({
          message: `${field} must be a number between ${minimum} and ${maximum}`,
        });
      }
      updates[field] = value;
    }

    const user = await User.findByIdAndUpdate(
      request.userId,
      { $set: updates },
      { new: true, runValidators: true },
    );
    if (!user) {
      return response.status(404).json({ message: "User account was not found" });
    }
    return response.json({ user: serializeUser(user) });
  } catch (error) {
    return next(error);
  }
}
