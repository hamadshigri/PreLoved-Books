import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select("role isActive");

    if (!user) {
      return res.status(401).json({
        message: "Account not found. Please sign in again.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: "This account has been suspended.",
      });
    }

    req.userId = decoded.userId;
    req.userRole = user.role || "user";
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Invalid or expired token.",
      });
    }

    next(error);
  }
};

export default authMiddleware;
