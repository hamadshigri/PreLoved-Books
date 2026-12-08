import mongoose from "mongoose";
import Book from "../models/book.model.js";
import User from "../models/user.model.js";

const makeBookSlug = (title, id) => {
  const titleSlug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  return `${titleSlug}-${id.toString().slice(-5)}`;
};

export const createBook = async (req, res) => {
  try {
    const { title, author, description, category, condition, price, images } =
      req.body;
    if (
      !title ||
      !author ||
      !description ||
      !category ||
      !condition ||
      price === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required book details.",
      });
    }

    const book = await Book.create({
      title,
      author,
      description,
      category,
      condition,
      price,
      images,
      seller: req.userId,
    });

    book.slug = makeBookSlug(book.title, book._id);

    await book.save();

    return res.status(201).json({
      message: "Book listing created successfully.",
      book,
    });
  } catch (error) {
    console.error("Create book error:", error);

    return res.status(500).json({
      message: "Something went wrong while creating the listing.",
    });
  }
};

export const getAvailableBooks = async (req, res) => {
  try {
    const {
      search,
      category,
      condition,
      minPrice,
      maxPrice,
      sortBy = "newest",
      page: requestedPage = "1",
      limit: requestedLimit = "8",
    } = req.query;

    const parsedPage = Number.parseInt(requestedPage, 10);
    const parsedLimit = Number.parseInt(requestedLimit, 10);
    const pageNumber = Math.max(1, Number.isFinite(parsedPage) ? parsedPage : 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.isFinite(parsedLimit) ? parsedLimit : 8),
    );

    const parsedMinPrice =
      minPrice !== undefined ? Number(minPrice) : undefined;
    const parsedMaxPrice =
      maxPrice !== undefined ? Number(maxPrice) : undefined;

    if (
      (parsedMinPrice !== undefined &&
        (!Number.isFinite(parsedMinPrice) || parsedMinPrice < 0)) ||
      (parsedMaxPrice !== undefined &&
        (!Number.isFinite(parsedMaxPrice) || parsedMaxPrice < 0))
    ) {
      return res.status(400).json({
        message: "Prices must be valid non-negative numbers.",
      });
    }

    if (
      parsedMinPrice !== undefined &&
      parsedMaxPrice !== undefined &&
      parsedMinPrice > parsedMaxPrice
    ) {
      return res.status(400).json({
        message: "minPrice cannot be greater than maxPrice.",
      });
    }

    const filter = { status: "available" };

    if (search?.trim()) {
      const searchRegex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: searchRegex }, { author: searchRegex }];
    }
    if (category?.trim()) {
      filter.category = category.trim();
    }
    if (condition?.trim()) {
      filter.condition = condition.trim();
    }
    if (parsedMinPrice !== undefined || parsedMaxPrice !== undefined) {
      filter.price = {};
      if (parsedMinPrice !== undefined) {
        filter.price.$gte = parsedMinPrice;
      }
      if (parsedMaxPrice !== undefined) {
        filter.price.$lte = parsedMaxPrice;
      }
    }

    const sortOptions = {
      newest: { createdAt: -1, _id: -1 },
      "price-low": { price: 1, createdAt: -1, _id: -1 },
      "price-high": { price: -1, createdAt: -1, _id: -1 },
    };
    const sort = sortOptions[sortBy] || sortOptions.newest;
    const total = await Book.countDocuments(filter);
    const pages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(pageNumber, pages);

    const books = await Book.find(filter)
      .populate("seller", "name")
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      count: books.length,
      books,
      pagination: { page, limit, total, pages, hasMore: page < pages },
    });
  } catch (error) {
    console.error("Get books error:", error);
    return res.status(500).json({
      message: "Something went wrong while fetching books.",
    });
  }
};

export const getBookAuthorSuggestions = async (req, res) => {
  try {
    const authors = await Book.distinct("author", {
      author: { $type: "string", $ne: "" },
    });

    return res.status(200).json({
      authors: authors.map((author) => author.trim()).filter(Boolean).sort(),
    });
  } catch (error) {
    console.error("Get author suggestions error:", error);
    return res.status(500).json({
      message: "Could not load author suggestions.",
    });
  }
};

export const getBookById = async (req, res) => {
  try {
    const { id } = req.params;

    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };

    const book = await Book.findOne(query).populate("seller", "name");

    if (!book) {
      return res.status(404).json({
        message: "Book not found.",
      });
    }

    return res.status(200).json({ book });
  } catch (error) {
    console.error("Get book error:", error);

    return res.status(500).json({
      message: "Something went wrong fetching the book.",
    });
  }
};

export const updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Book not found" });
    }
    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    if (book.seller.toString() !== req.userId) {
      return res.status(403).json({
        message: "You are not allowed to update this listing.",
      });
    }

    const allowedFields = [
      "title",
      "author",
      "description",
      "category",
      "condition",
      "price",
      "images",
      "status",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        book[field] = req.body[field];
      }
    }

    if (!book.slug || req.body.title !== undefined) {
      book.slug = makeBookSlug(book.title, book._id);
    }

    await book.save();

    return res.status(200).json({
      message: "Book listing updated successfully.",
      book,
    });
  } catch (error) {
    console.error("Update book error:", error);

    return res.status(500).json({
      message: "Something went wrong while updating the listing.",
    });
  }
};

export const deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        message: "Book not found.",
      });
    }
    
    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found.",
      });
    }

    if (book.seller.toString() !== req.userId) {
      return res.status(403).json({
        message: "You are not allowed to delete this listing.",
      });
    }

    await book.deleteOne();
    await User.updateMany(
      { savedBooks: book._id },
      { $pull: { savedBooks: book._id } },
    );

    return res.status(200).json({
      message: "Book listing deleted successfully.",
    });
  } catch (error) {
    console.error("Delete book error:", error);

    return res.status(500).json({
      message: "Something went wrong while deleting the listing.",
    });
  }
};

export const markBookAsSold = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({
        message: "Book not found.",
      });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found.",
      });
    }

    if (book.seller.toString() !== req.userId) {
      return res.status(403).json({
        message: "You are not allowed to update this listing.",
      });
    }

    ((book.status = "sold"), await book.save());

    return res.status(200).json({
      message: "Book marked as sold.",
      book,
    });
  } catch (error) {
    console.error("Mark book as sold error:", error);
    return res.status(500).json({
      message: "Something went wrong while updating the listing.",
    });
  }
};

export const getMyListings = async (req, res) => {
  try {
    const books = await Book.find({ seller: req.userId }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      count: books.length,
      books,
    });
  } catch (error) {
    console.error("Get my listings error:", error);

    return res.status(500).json({
      message: "Something went wrong while fetching your listings.",
    });
  }
};

export const getBookSellerContact = async (req, res) => {
  try {
    const { id } = req.params;
    const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };

    const book = await Book.findOne(query).populate("seller", "name phone");

    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    if (book.status === "sold") {
      return res.status(409).json({
        message: "This book is no longer available.",
      });
    }
    return res.status(200).json({
      seller: {
        name: book.seller?.name,
        phone: book.seller?.phone,
      },
    });
  } catch (error) {
    console.error("Get seller contact error:", error);
    return res.status(500).json({
      message: "Could not retrieve seller contact details.",
    });
  }
};

export const getSavedBooks = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate({
      path: "savedBooks",
      options: { sort: { createdAt: -1 } },
      populate: { path: "seller", select: "name" },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      books: (user.savedBooks || []).filter(Boolean),
    });
  } catch (error) {
    console.error("Get saved books error:", error);
    return res.status(500).json({ message: "Could not load your saved books." });
  }
};

export const saveBook = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Book not found." });
    }

    const book = await Book.findById(id).select("_id status");
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }
    if (book.status === "sold") {
      return res.status(409).json({ message: "This book has already been sold." });
    }

    await User.updateOne(
      { _id: req.userId },
      { $addToSet: { savedBooks: book._id } },
    );

    return res.status(200).json({ message: "Book saved." });
  } catch (error) {
    console.error("Save book error:", error);
    return res.status(500).json({ message: "Could not save this book." });
  }
};

export const unsaveBook = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Book not found." });
    }

    await User.updateOne(
      { _id: req.userId },
      { $pull: { savedBooks: id } },
    );

    return res.status(200).json({ message: "Book removed from saved books." });
  } catch (error) {
    console.error("Unsave book error:", error);
    return res.status(500).json({ message: "Could not remove this saved book." });
  }
};
