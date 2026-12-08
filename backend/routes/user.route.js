import express from "express";
import { loginUser, registerUser, verifyEmail, requestPasswordReset, resetPassword, verifyPasswordResetCode } from "../controllers/user.controller.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-email", verifyEmail);
router.post("/forgot-password", requestPasswordReset);
router.post("/verify-reset-code", verifyPasswordResetCode);
router.post("/reset-password", resetPassword);
router.post("/login", loginUser);

export default router;
