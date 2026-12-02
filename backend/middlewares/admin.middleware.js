const adminMiddleware = (req, res, next) => {
  if (req.userRole !== "admin") {
    return res.status(403).json({
      message: "Administrator access required.",
    });
  }

  next();
};

export default adminMiddleware;
