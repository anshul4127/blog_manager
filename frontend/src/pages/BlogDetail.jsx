import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const BlogDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [blog, setBlog] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const { data } = await api.get(`/blogs/${id}`);
        setBlog(data.blog);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load blog");
      }
    };
    fetchBlog();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this blog permanently?")) return;
    try {
      await api.delete(`/blogs/${id}`);
      navigate("/my-blogs");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete blog");
    }
  };

  if (error) return <p className="error-text">{error}</p>;
  if (!blog) return <p>Loading...</p>;

  const isOwner = isAuthenticated && user._id === blog.author._id;

  return (
    <div className="blog-detail">
      {blog.coverImage && <img src={blog.coverImage} alt={blog.title} className="cover" />}
      <h1>{blog.title}</h1>
      <p className="blog-meta">
        by {blog.author.name} · {new Date(blog.createdAt).toLocaleDateString()}
      </p>

      {blog.tags?.length > 0 && (
        <div className="tags">
          {blog.tags.map((tag) => (
            <span key={tag} className="tag">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="blog-content">{blog.content}</div>

      {isOwner && (
        <div className="blog-actions">
          <Link to={`/edit/${blog._id}`}>Edit</Link>
          <button onClick={handleDelete}>Delete</button>
        </div>
      )}
    </div>
  );
};

export default BlogDetail;