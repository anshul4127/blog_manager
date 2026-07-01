import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verifies the JWT sent in the Authorization header and attaches
// the authenticated user (minus password) to req.user
export const protect = async (req, res, next) => {
  let token;

  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      token = authHeader.split(" ")[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "User no longer exists" });
      }

      return next();
    } catch (error) {
      console.error("Token verification failed:", error.message);
      return res.status(401).json({ message: "Not authorized, invalid token" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
};

// Optional middleware: ensures the logged-in user owns the resource
// (used e.g. before updating/deleting a blog)
export const isOwner = (resourceOwnerField = "author") => {
  return (req, res, next) => {
    if (!req.resource) {
      return res.status(500).json({ message: "Resource not attached to request" });
    }
    const ownerId = req.resource[resourceOwnerField]?.toString();
    if (ownerId !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to modify this resource" });
    }
    next();
  };
};
