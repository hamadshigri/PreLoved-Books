import User from "../models/user.model.js";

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
