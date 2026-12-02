import express from "express";
import adminMiddleware from "../middlewares/admin.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getAdminUsers,
  setAdminUserStatus,
} from "../controllers/admin.controller.js";

const router = express.Router();

router.use(authMiddleware, adminMiddleware);
router.get("/users", getAdminUsers);
router.patch("/users/:id/status", setAdminUserStatus);

export default router;
