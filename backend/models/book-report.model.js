import mongoose from "mongoose";

const bookReportSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    bookTitle: { type: String, required: true, trim: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reason: {
      type: String,
      required: true,
      enum: ["already-sold", "suspected-scam", "misleading-listing", "other"],
    },
    details: { type: String, trim: true, maxlength: 1000, default: "" },
    status: {
      type: String,
      enum: ["open", "reviewing", "resolved", "dismissed"],
      default: "open",
      index: true,
    },
  },
  { timestamps: true },
);

bookReportSchema.index({ book: 1, reporter: 1 }, { unique: true });

const BookReport = mongoose.model("BookReport", bookReportSchema);
export default BookReport;
