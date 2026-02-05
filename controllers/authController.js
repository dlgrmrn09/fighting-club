import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const signToken = (payload) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign(payload, secret, { expiresIn });
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ where: { email: normalizedEmail } });

    if (existing) {
      return res.status(409).json({ message: "Email already in use." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name || null,
      email: normalizedEmail,
      passwordHash,
    });

    const token = signToken({ id: user.id, email: user.email });
    const safeUser = user.toJSON();
    delete safeUser.passwordHash;

    return res.status(201).json({ token, user: safeUser });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Server error." });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const userRow = await User.findOne({ where: { email: normalizedEmail } });

    if (!userRow) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const match = await bcrypt.compare(password, userRow.passwordHash);

    if (!match) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = signToken({ id: userRow.id, email: userRow.email });

    return res.status(200).json({
      token,
      user: { id: userRow.id, name: userRow.name, email: userRow.email },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Server error." });
  }
};

export const me = async (req, res) => {
  return res.status(200).json({ user: req.user });
};
