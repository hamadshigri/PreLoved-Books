import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  createBook,
  deleteBook,
  getAvailableBooks,
  getBookAuthorSuggestions,
  getBookById,
  getSavedBooks,
  getBookSellerContact,
  getMyListings,
  markBookAsSold,
  saveBook,
  unsaveBook,
  updateBook,
} from "../controllers/book.controller.js";
import uploadBookImagesMiddleware from "../middlewares/book-image-upload.middleware.js";
import { uploadBookImages } from "../controllers/image.controller.js";
import { createBookReport } from "../controllers/report.controller.js";

const router = express.Router();

router.get("/", getAvailableBooks);
router.get("/suggestions/authors", getBookAuthorSuggestions);
router.get("/saved", authMiddleware, getSavedBooks);
router.get("/my-listings", authMiddleware, getMyListings);
router.post("/", authMiddleware, createBook);
router.post("/:id/save", authMiddleware, saveBook);
router.delete("/:id/save", authMiddleware, unsaveBook);
router.post(
  "/images",
  authMiddleware,
  uploadBookImagesMiddleware,
  uploadBookImages,
);
router.get("/:id/contact", authMiddleware, getBookSellerContact);
router.post("/:id/reports", authMiddleware, createBookReport);
router.get("/:id", getBookById);
router.patch("/:id", authMiddleware, updateBook);
router.patch("/:id/sold", authMiddleware, markBookAsSold);
router.delete("/:id", authMiddleware, deleteBook);

export default router;
