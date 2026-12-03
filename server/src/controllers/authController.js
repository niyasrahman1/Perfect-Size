import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { serializeUser } from "../utils/serializeUser.js";

function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    subject: userId.toString(),
    expiresIn: "1d",
  });
}

export async function register(request, response, next) {
  try {
    const { name, email, password } = request.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return response.status(400).json({
        message: "Enter your name, a valid email, and a password of at least 8 characters",
      });
    }

    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
    if (existingUser) {
      return response.status(409).json({ message: "An account with that email already exists" });
    }

    const user = await User.create({ name: name.trim(), email, password });
    return response.status(201).json({
      token: createToken(user._id),
      user: serializeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: "An account with that email already exists" });
    }
    return next(error);
  }
}

export async function login(request, response, next) {
  try {
    const { email, password } = request.body;
    if (typeof email !== "string" || typeof password !== "string") {
      return response.status(400).json({ message: "Enter your email and password" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return response.status(401).json({ message: "Email or password is incorrect" });
    }

    return response.json({ token: createToken(user._id), user: serializeUser(user) });
  } catch (error) {
    return next(error);
  }
}

export async function getCurrentUser(request, response, next) {
  try {
    const user = await User.findById(request.userId);
    if (!user) {
      return response.status(401).json({ message: "This account no longer exists" });
    }
    return response.json({ user: serializeUser(user) });
  } catch (error) {
    return next(error);
  }
}
