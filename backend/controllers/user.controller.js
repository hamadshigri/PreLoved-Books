import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import sgMail from "@sendgrid/mail";
import User from "../models/user.model.js";

const normalizeEmail = (email) => email.trim().toLowerCase();
const validEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const sendVerificationCode = async (email, code) => {
  if (!process.env.SENDGRID_API_KEY || !process.env.SENDGRID_FROM_EMAIL) {
    throw new Error("Email verification is not configured.");
  }
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  await sgMail.send({
    to: email,
    from: process.env.SENDGRID_FROM_EMAIL,
    subject: "Your Preloved Books verification code",
    text: `Your verification code is ${code}. It expires in 10 minutes.`,
    html: `<p>Your Preloved Books verification code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:5px">${code}</p><p>It expires in 10 minutes.</p>`,
  });
};
const sendPasswordResetCode = async (email, code) => {
  const apiKey = process.env.SENDGRID_API_KEY?.trim();
  const fromEmail = process.env.SENDGRID_FROM_EMAIL?.trim();
  if (!apiKey || !fromEmail) throw new Error("Backend email configuration is missing SENDGRID_API_KEY or SENDGRID_FROM_EMAIL.");
  sgMail.setApiKey(apiKey);
  try {
    await sgMail.send({ to: email, from: fromEmail, subject: "Your Preloved Books password reset code", text: `Your password reset code is ${code}. It expires in 10 minutes.`, html: `<p>Your password reset code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:5px">${code}</p><p>It expires in 10 minutes. If you did not request a reset, ignore this email.</p>` });
  } catch (error) {
    const sendGridMessage = error.response?.body?.errors?.map((item) => item.message).join(" ");
    console.error("SendGrid password reset delivery failed:", error.code || error.response?.statusCode || "unknown", sendGridMessage || error.message);
    if (error.response?.statusCode === 401 || error.response?.statusCode === 403) {
      throw new Error("SendGrid rejected the API key or sender. Check that the key has Mail Send access and the From address is verified in SendGrid.");
    }
    if (sendGridMessage?.toLowerCase().includes("verified sender")) {
      throw new Error("SendGrid rejected the From address. Verify SENDGRID_FROM_EMAIL as a Single Sender or authenticate its domain.");
    }
    throw new Error("SendGrid could not accept the reset email. Check the backend logs for the SendGrid response.");
  }
};

export const requestPasswordReset = async (req, res) => {
  try {
    const email = typeof req.body.email === "string" ? normalizeEmail(req.body.email) : "";
    if (!validEmail(email)) return res.status(400).json({ message: "Enter a valid email address." });
    const user = await User.findOne({ email, $or: [{ emailVerified: true }, { emailVerified: { $exists: false } }] });
    // Keep this response the same whether or not the account exists.
    if (!user) return res.status(200).json({ message: "If an account exists for this email, a reset code has been sent. Check your inbox and spam folder." });
    const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
    await sendPasswordResetCode(email, code);
    user.passwordResetCodeHash = crypto.createHash("sha256").update(code).digest("hex");
    user.passwordResetCodeExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.passwordResetCodeAttempts = 0;
    await user.save();
    return res.status(200).json({ message: "If an account exists for this email, a reset code has been sent. Check your inbox and spam folder." });
  } catch (error) {
    console.error("Password reset request error:", error);
    return res.status(502).json({ message: error.message || "Could not send a password reset email. Please try again." });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const email = typeof req.body.email === "string" ? normalizeEmail(req.body.email) : "";
    const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!validEmail(email) || !/^\d{6}$/.test(code) || password.trim().length < 8) return res.status(400).json({ message: "Enter a valid email, six-digit code, and password of at least 8 characters." });
    const user = await User.findOne({ email, $or: [{ emailVerified: true }, { emailVerified: { $exists: false } }] }).select("+passwordResetCodeHash +passwordResetCodeExpiresAt +passwordResetCodeAttempts");
    if (!user || !user.passwordResetCodeHash) return res.status(400).json({ message: "Reset code is invalid or expired. Request a new code." });
    if ((user.passwordResetCodeAttempts || 0) >= 5) return res.status(429).json({ message: "Too many incorrect attempts. Request a new reset code." });
    if (!user.passwordResetCodeExpiresAt || user.passwordResetCodeExpiresAt < new Date()) return res.status(400).json({ message: "Reset code has expired. Request a new code." });
    const codeHash = crypto.createHash("sha256").update(code).digest("hex");
    if (codeHash !== user.passwordResetCodeHash) {
      user.passwordResetCodeAttempts = (user.passwordResetCodeAttempts || 0) + 1;
      if (user.passwordResetCodeAttempts >= 5) user.passwordResetCodeHash = undefined;
      await user.save();
      const remaining = 5 - user.passwordResetCodeAttempts;
      return res.status(remaining ? 400 : 429).json({ message: remaining ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.` : "Too many incorrect attempts. Request a new reset code." });
    }
    user.password = await bcrypt.hash(password, 12);
    user.passwordResetCodeHash = undefined;
    user.passwordResetCodeExpiresAt = undefined;
    user.passwordResetCodeAttempts = 0;
    await user.save();
    return res.status(200).json({ message: "Password reset successfully. You can now log in." });
  } catch (error) {
    console.error("Password reset error:", error);
    return res.status(500).json({ message: "Could not reset your password. Please try again." });
  }
};

export const verifyPasswordResetCode = async (req, res) => {
  try {
    const email = typeof req.body.email === "string" ? normalizeEmail(req.body.email) : "";
    const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
    if (!validEmail(email) || !/^\d{6}$/.test(code)) return res.status(400).json({ message: "Enter a valid email and six-digit reset code." });
    const user = await User.findOne({ email, $or: [{ emailVerified: true }, { emailVerified: { $exists: false } }] }).select("+passwordResetCodeHash +passwordResetCodeExpiresAt +passwordResetCodeAttempts");
    if (!user || !user.passwordResetCodeHash) return res.status(400).json({ message: "Reset code is invalid or expired. Request a new code." });
    if ((user.passwordResetCodeAttempts || 0) >= 5) return res.status(429).json({ message: "Too many incorrect attempts. Request a new reset code." });
    if (!user.passwordResetCodeExpiresAt || user.passwordResetCodeExpiresAt < new Date()) return res.status(400).json({ message: "Reset code has expired. Request a new code." });
    const hash = crypto.createHash("sha256").update(code).digest("hex");
    if (hash !== user.passwordResetCodeHash) {
      user.passwordResetCodeAttempts = (user.passwordResetCodeAttempts || 0) + 1;
      if (user.passwordResetCodeAttempts >= 5) user.passwordResetCodeHash = undefined;
      await user.save();
      const remaining = 5 - user.passwordResetCodeAttempts;
      return res.status(remaining ? 400 : 429).json({ message: remaining ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.` : "Too many incorrect attempts. Request a new reset code." });
    }
    return res.status(200).json({ message: "Code verified. Enter your new password." });
  } catch (error) {
    console.error("Password reset code verification error:", error);
    return res.status(500).json({ message: "Could not verify the reset code. Please try again." });
  }
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.trim() || typeof password !== "string" || !password.trim()) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }
    const cleanName = name.trim();
    const normalizedEmail = normalizeEmail(email);
    if (cleanName.length < 2 || cleanName.length > 80) return res.status(400).json({ message: "Name must be between 2 and 80 characters." });
    if (!validEmail(normalizedEmail)) return res.status(400).json({ message: "Enter a valid email address." });
    if (password.trim().length < 8) return res.status(400).json({ message: "Password must be at least 8 characters long." });

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser?.emailVerified) return res.status(409).json({ message: "An account with this email already exists." });

    const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
    const codeHash = crypto.createHash("sha256").update(code).digest("hex");
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = existingUser || new User({ email: normalizedEmail });
    user.name = cleanName;
    user.password = hashedPassword;
    user.phone = typeof phone === "string" ? phone.trim() : "";
    user.emailVerified = false;
    user.verificationCodeHash = codeHash;
    user.verificationCodeExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.verificationCodeAttempts = 0;
    await user.save();
    await sendVerificationCode(normalizedEmail, code);
    return res.status(200).json({ message: "Verification code sent. Check your email to finish creating your account." });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An account with this email already exists." });
    console.error("User registration error:", error);
    return res.status(error.message === "Email verification is not configured." ? 503 : 500).json({ message: error.message === "Email verification is not configured." ? error.message : "Could not send the verification email. Please try again." });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const email = typeof req.body.email === "string" ? normalizeEmail(req.body.email) : "";
    const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
    if (!validEmail(email) || !/^\d{6}$/.test(code)) return res.status(400).json({ message: "Enter a valid email and six-digit code." });
    const user = await User.findOne({ email }).select("+verificationCodeHash +verificationCodeExpiresAt +verificationCodeAttempts");
    if (!user) return res.status(400).json({ message: "No pending signup was found for this email." });
    if (user.emailVerified) return res.status(409).json({ message: "This email is already verified. Please log in." });
    if ((user.verificationCodeAttempts || 0) >= 5 || !user.verificationCodeHash) {
      return res.status(429).json({ message: "Too many incorrect attempts. Please sign up again to get a new code." });
    }
    const codeHash = crypto.createHash("sha256").update(code).digest("hex");
    if (!user.verificationCodeExpiresAt || user.verificationCodeExpiresAt < new Date()) {
      return res.status(400).json({ message: "The code is invalid or expired. Please sign up again to get a new code." });
    }
    if (codeHash !== user.verificationCodeHash) {
      user.verificationCodeAttempts = (user.verificationCodeAttempts || 0) + 1;
      if (user.verificationCodeAttempts >= 5) user.verificationCodeHash = undefined;
      await user.save();
      const remaining = Math.max(0, 5 - user.verificationCodeAttempts);
      return res.status(remaining ? 400 : 429).json({ message: remaining ? `Incorrect code. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.` : "Too many incorrect attempts. Please sign up again to get a new code." });
    }
    user.emailVerified = true;
    user.verificationCodeHash = undefined;
    user.verificationCodeExpiresAt = undefined;
    user.verificationCodeAttempts = 0;
    await user.save();
    return res.status(200).json({ message: "Email verified. You can now log in." });
  } catch (error) {
    console.error("Email verification error:", error);
    return res.status(500).json({ message: "Could not verify this email. Please try again." });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) return res.status(400).json({ message: "Email and password are required." });
    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Invalid email or password." });
    if (!user.emailVerified) return res.status(403).json({ message: "Please verify your email before logging in." });
    if (user.isActive === false) return res.status(403).json({ message: "This account has been suspended. Contact support for help." });
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not defined.");
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    return res.status(200).json({ message: "Login successful.", token, user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role || "user" } });
  } catch (error) {
    console.error("User login error:", error);
    return res.status(500).json({ message: "Something went wrong while logging in." });
  }
};
