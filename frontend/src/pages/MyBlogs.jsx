import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const MyBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyBlogs = async () => {
      try {
        const { data } = await api.get("/blogs/mine");
        setBlogs(data.blogs);
      } catch (err) {
        console.error("Failed to load your blogs", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyBlogs();
  }, []);

  if (loading) return <p>Loading your blogs...</p>;

  return (
    <div className="my-blogs-page">
      <h2>My Blogs</h2>
      {blogs.length === 0 ? (
        <p>You haven't written any blogs yet.</p>
      ) : (
        <div className="blog-grid">
          {blogs.map((blog) => (
            <Link to={`/blogs/${blog._id}`} key={blog._id} className="blog-card">
              <h3>{blog.title}</h3>
              <p className="blog-meta">{new Date(blog.createdAt).toLocaleDateString()}</p>
              <p>{blog.content.slice(0, 120)}...</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBlogs;