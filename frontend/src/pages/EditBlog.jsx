import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

const EditBlog = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: "", content: "", coverImage: "", tags: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const { data } = await api.get(`/blogs/${id}`);
        const blog = data.blog;
        setForm({
          title: blog.title,
          content: blog.content,
          coverImage: blog.coverImage || "",
          tags: (blog.tags || []).join(", "),
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load blog");
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [id]);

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
      await api.put(`/blogs/${id}`, payload);
      navigate(`/blogs/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update blog");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="blog-form-page">
      <h2>Edit blog</h2>
      {error && <p className="error-text">{error}</p>}
      <form onSubmit={handleSubmit}>
        <input type="text" name="title" value={form.title} onChange={handleChange} required />
        <input
          type="text"
          name="coverImage"
          placeholder="Cover image URL"
          value={form.coverImage}
          onChange={handleChange}
        />
        <input
          type="text"
          name="tags"
          placeholder="Tags, comma separated"
          value={form.tags}
          onChange={handleChange}
        />
        <textarea name="content" rows={12} value={form.content} onChange={handleChange} required />
        <button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
};

export default EditBlog;