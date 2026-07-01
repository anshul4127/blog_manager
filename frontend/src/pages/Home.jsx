import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const Home = () => {
  const [blogs, setBlogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchBlogs = async (pageNum = 1, searchTerm = "") => {
    setLoading(true);
    try {
      const { data } = await api.get("/blogs", {
        params: { page: pageNum, limit: 6, search: searchTerm || undefined },
      });
      setBlogs(data.blogs);
      setPages(data.pagination.pages);
      setPage(data.pagination.page);
    } catch (err) {
      console.error("Failed to load blogs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs(1, "");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchBlogs(1, search);
  };

  return (
    <div className="home-page">
      <form onSubmit={handleSearch} className="search-bar">
        <input
          type="text"
          placeholder="Search blogs..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {loading ? (
        <p>Loading blogs...</p>
      ) : blogs.length === 0 ? (
        <p>No blogs found.</p>
      ) : (
        <div className="blog-grid">
          {blogs.map((blog) => (
            <Link to={`/blogs/${blog._id}`} key={blog._id} className="blog-card">
              {blog.coverImage && <img src={blog.coverImage} alt={blog.title} />}
              <h3>{blog.title}</h3>
              <p className="blog-meta">
                by {blog.author?.name || "Unknown"} ·{" "}
                {new Date(blog.createdAt).toLocaleDateString()}
              </p>
              <p>{blog.content.slice(0, 120)}...</p>
            </Link>
          ))}
        </div>
      )}

      <div className="pagination">
        <button disabled={page <= 1} onClick={() => fetchBlogs(page - 1, search)}>
          Prev
        </button>
        <span>
          Page {page} of {pages}
        </span>
        <button disabled={page >= pages} onClick={() => fetchBlogs(page + 1, search)}>
          Next
        </button>
      </div>
    </div>
  );
};

export default Home;