import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { createToken, cookieOptions } from "../utils/token.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const cookieName = () => process.env.COOKIE_NAME || "taskflow_token";

router.post("/signup", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password)
      return res.status(400).json({ message: "Name, email and password are required." });
    if (name.trim().length > 80 || password.length < 8 || password.length > 128)
      return res.status(400).json({ message: "Name must be under 80 characters and password must be 8–128 characters." });

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail))
      return res.status(400).json({ message: "Enter a valid email address." });
    if (await User.exists({ email: normalizedEmail }))
      return res.status(409).json({ message: "An account with this email already exists." });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: passwordHash });
    res.cookie(cookieName(), createToken(user._id), cookieOptions());
    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required." });

    const user = await User.findOne({ email }).select("+password");
    const valid = user && await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: "Incorrect email or password." });

    res.cookie(cookieName(), createToken(user._id), cookieOptions());
    res.json({ user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
});

router.post("/logout", (_req, res) => {
  res.clearCookie(cookieName(), { ...cookieOptions(), maxAge: undefined });
  res.json({ message: "Signed out successfully." });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email } });
});

export default router;
