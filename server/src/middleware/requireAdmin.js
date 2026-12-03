import User from "../models/User.js";

export async function requireAdmin(request, response, next) {
  try {
    const user = await User.findById(request.userId).select("role");
    if (!user || user.role !== "admin") {
      return response.status(403).json({ message: "Admin access is required" });
    }
    return next();
  } catch (error) {
    return next(error);
  }
}
