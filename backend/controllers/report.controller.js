import mongoose from "mongoose";
import Book from "../models/book.model.js";
import BookReport from "../models/book-report.model.js";

const validReasons = ["already-sold", "suspected-scam", "misleading-listing", "other"];

export const createBookReport = async (req, res) => {
  try {
    const { reason, details = "" } = req.body;
    if (!validReasons.includes(reason)) {
      return res.status(400).json({ message: "Choose a valid report reason." });
    }
    if (typeof details !== "string" || details.trim().length > 1000) {
      return res.status(400).json({ message: "Details must be 1,000 characters or fewer." });
    }

    // Book detail URLs may use either the Mongo ID or the public slug.
    const bookQuery = mongoose.isValidObjectId(req.params.id)
      ? { _id: req.params.id }
      : { slug: req.params.id };
    const book = await Book.findOne(bookQuery).select("title seller");
    if (!book) return res.status(404).json({ message: "Book listing not found." });
    if (String(book.seller) === String(req.userId)) {
      return res.status(403).json({ message: "You cannot report your own listing." });
    }

    const report = await BookReport.create({
      book: book._id,
      bookTitle: book.title,
      seller: book.seller,
      reporter: req.userId,
      reason,
      details: details.trim(),
    });
    return res.status(201).json({ message: "Thank you. Your report has been sent for review.", reportId: report._id });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "You have already reported this listing." });
    }
    console.error("Book report submission error:", error);
    return res.status(500).json({ message: "Could not submit this report." });
  }
};
