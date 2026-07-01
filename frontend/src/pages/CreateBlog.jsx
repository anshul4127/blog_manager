import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const CreateBlog = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    content: "",
    coverImage: "",
    tags: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };
      const { data } = await api.post("/blogs", payload);
      navigate(`/blogs/${data.blog._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to publish blog");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="blog-form-page">
      <h2>Write a new blog</h2>
      {error && <p className="error-text">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="title"
          placeholder="Blog title"
          value={form.title}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="coverImage"
          placeholder="Cover image URL (optional)"
          value={form.coverImage}
          onChange={handleChange}
        />
        <input
          type="text"
          name="tags"
          placeholder="Tags, comma separated (e.g. react, nodejs)"
          value={form.tags}
          onChange={handleChange}
        />
        <textarea
          name="content"
          placeholder="Write your blog content here..."
          rows={12}
          value={form.content}
          onChange={handleChange}
          required
        />
        <button type="submit" disabled={submitting}>
          {submitting ? "Publishing..." : "Publish"}
        </button>
      </form>
    </div>
  );
};

export default CreateBlog;