import express from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  createBook,
  deleteBook,
  getAvailableBooks,
  getBookAuthorSuggestions,
  getBookById,
  getBookSellerContact,
  getMyListings,
  markBookAsSold,
  updateBook,
} from "../controllers/book.controller.js";
import uploadBookImagesMiddleware from "../middlewares/book-image-upload.middleware.js";
import { uploadBookImages } from "../controllers/image.controller.js";

const router = express.Router();

router.get("/", getAvailableBooks);
router.get("/suggestions/authors", getBookAuthorSuggestions);
router.get("/my-listings", authMiddleware, getMyListings);
router.post("/", authMiddleware, createBook);
router.post(
  "/images",
  authMiddleware,
  uploadBookImagesMiddleware,
  uploadBookImages,
);
router.get("/:id/contact", authMiddleware, getBookSellerContact);
router.get("/:id", getBookById);
router.patch("/:id", authMiddleware, updateBook);
router.patch("/:id/sold", authMiddleware, markBookAsSold);
router.delete("/:id", authMiddleware, deleteBook);

export default router;
