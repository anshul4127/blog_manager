import express from "express";
import {
  createBlog,
  getBlogs,
  getBlogById,
  getMyBlogs,
  updateBlog,
  deleteBlog,
} from "../controllers/blogController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getBlogs);

// Private routes (must come before "/:id" to avoid "mine" being treated as an id)
router.get("/mine", protect, getMyBlogs);
router.post("/", protect, createBlog);

// Public + private mixed on the same path, differentiated by method
router.get("/:id", getBlogById);
router.put("/:id", protect, updateBlog);
router.delete("/:id", protect, deleteBlog);

export default router;
