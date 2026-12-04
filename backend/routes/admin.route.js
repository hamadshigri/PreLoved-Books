import express from "express";
import adminMiddleware from "../middlewares/admin.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getAdminUsers,
  getAdminReports,
  getAdminListings,
  setAdminUserStatus,
  setAdminReportStatus,
  setAdminListingStatus,
} from "../controllers/admin.controller.js";

const router = express.Router();

router.use(authMiddleware, adminMiddleware);
router.get("/users", getAdminUsers);
router.get("/reports", getAdminReports);
router.get("/listings", getAdminListings);
router.patch("/users/:id/status", setAdminUserStatus);
router.patch("/reports/:id/status", setAdminReportStatus);
router.patch("/listings/:id/status", setAdminListingStatus);

export default router;
