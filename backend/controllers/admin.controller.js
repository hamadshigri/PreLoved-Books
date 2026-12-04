import User from "../models/user.model.js";
import BookReport from "../models/book-report.model.js";
import Book from "../models/book.model.js";
import mongoose from "mongoose";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getAdminUsers = async (req, res) => {
  try {
    const requestedPage = Number.parseInt(req.query.page, 10) || 1;
    const requestedLimit = Number.parseInt(req.query.limit, 10) || 20;
    const page = Math.max(1, requestedPage);
    const limit = Math.min(50, Math.max(1, requestedLimit));
    const search = String(req.query.search || "").trim();
    const filter = {};

    if (search) {
      const safeSearch = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: safeSearch },
        { email: safeSearch },
        { phone: safeSearch },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("name email phone role isActive createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      users: users.map((user) => ({
        ...user,
        role: user.role || "user",
        isActive: user.isActive !== false,
      })),
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    console.error("Admin user list error:", error);
    return res.status(500).json({
      message: "Could not load users.",
    });
  }
};

export const setAdminUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false.",
      });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (String(user._id) === String(req.userId)) {
      return res.status(400).json({
        message: "You cannot suspend your own administrator account.",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        message: "Administrator accounts cannot be managed from this panel.",
      });
    }

    user.isActive = isActive;
    await user.save();

    return res.status(200).json({
      message: isActive ? "User access restored." : "User suspended.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user",
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Admin user status update error:", error);
    return res.status(500).json({
      message: "Could not update this user's access.",
    });
  }
};

export const getAdminReports = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const status = String(req.query.status || "").trim();
    const filter = {};
    if (["open", "reviewing", "resolved", "dismissed"].includes(status)) filter.status = status;
    const [reports, total] = await Promise.all([
      BookReport.find(filter)
        .populate("reporter", "name email")
        .populate("seller", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      BookReport.countDocuments(filter),
    ]);
    return res.status(200).json({
      reports,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (error) {
    console.error("Admin report list error:", error);
    return res.status(500).json({ message: "Could not load listing reports." });
  }
};

export const setAdminReportStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["open", "reviewing", "resolved", "dismissed"].includes(status)) {
      return res.status(400).json({ message: "Choose a valid report status." });
    }
    const report = await BookReport.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true },
    );
    if (!report) return res.status(404).json({ message: "Report not found." });
    return res.status(200).json({ message: "Report status updated.", report });
  } catch (error) {
    console.error("Admin report status update error:", error);
    return res.status(500).json({ message: "Could not update this report." });
  }
};

export const getAdminListings = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const status = String(req.query.status || "").trim();
    const search = String(req.query.search || "").trim();
    const filter = {};
    if (["available", "sold"].includes(status)) filter.status = status;
    if (search) {
      const safeSearch = new RegExp(escapeRegex(search), "i");
      const matchingSellers = await User.find({ name: safeSearch }).distinct("_id");
      filter.$or = [
        { title: safeSearch },
        { author: safeSearch },
        { seller: { $in: matchingSellers } },
      ];
    }

    const [books, total] = await Promise.all([
      Book.find(filter)
        .populate("seller", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Book.countDocuments(filter),
    ]);

    const bookIds = books.map((book) => book._id);
    const reports = bookIds.length
      ? await BookReport.find({ book: { $in: bookIds } })
          .select("book reason details status createdAt")
          .sort({ createdAt: -1 })
          .lean()
      : [];
    const reportGroups = new Map();
    for (const report of reports) {
      const key = String(report.book);
      const group = reportGroups.get(key) || { count: 0, recent: [] };
      group.count += 1;
      if (group.recent.length < 3) {
        const { book: _book, ...reportSummary } = report;
        group.recent.push(reportSummary);
      }
      reportGroups.set(key, group);
    }

    return res.status(200).json({
      listings: books.map((book) => ({
        ...book,
        reportSummary: reportGroups.get(String(book._id)) || { count: 0, recent: [] },
      })),
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (error) {
    console.error("Admin listing list error:", error);
    return res.status(500).json({ message: "Could not load book listings." });
  }
};

export const setAdminListingStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Book listing not found." });
    }
    const { status } = req.body;
    if (!["available", "sold"].includes(status)) {
      return res.status(400).json({ message: "Status must be available or sold." });
    }
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book listing not found." });
    book.status = status;
    await book.save();
    return res.status(200).json({ message: `Listing marked ${status}.`, book: { _id: book._id, status: book.status } });
  } catch (error) {
    console.error("Admin listing status update error:", error);
    return res.status(500).json({ message: "Could not update listing status." });
  }
};
