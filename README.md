# BlogSpace — Full-Stack Blog Platform

A full-stack blog application with JWT authentication, a modular Express REST API,
MongoDB/Mongoose data layer, and a React frontend using Context API for global
auth state (no prop drilling).

## Architecture

```
blog-app/
├── backend/
│   ├── config/db.js              # Mongoose connection
│   ├── models/User.js            # User schema + password hashing
│   ├── models/Blog.js            # Blog schema, author: ObjectId ref -> User
│   ├── controllers/
│   │   ├── authController.js     # register, login, getMe, updateMe
│   │   └── blogController.js     # CRUD, scoped to creator
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── blogRoutes.js
│   ├── middleware/authMiddleware.js  # JWT verification (protect)
│   ├── utils/generateToken.js
│   └── server.js                 # app entry, mounts modular routes
│
└── frontend/
    └── src/
        ├── api/axios.js          # axios instance, auto-attaches JWT
        ├── context/AuthContext.jsx  # global login state + user data
        ├── components/Navbar.jsx, PrivateRoute.jsx
        ├── pages/                # Home, Login, Register, BlogDetail,
        │                         # CreateBlog, EditBlog, MyBlogs
        ├── App.jsx                # routes
        └── main.jsx               # AuthProvider wraps <App />
```

## How the pieces connect

- **JWT auth**: on register/login, the backend signs a token with the user's id
  and returns it. The frontend stores it in `localStorage` and axios attaches
  it as `Authorization: Bearer <token>` on every request via an interceptor.
  Protected backend routes run through `protect` middleware, which verifies the
  token and attaches `req.user`.

- **React Context for auth**: `AuthContext.jsx` exposes `user`, `isAuthenticated`,
  `login`, `register`, `logout`, `updateUser`. `main.jsx` wraps the whole app in
  `<AuthProvider>`, so any page/component calls `useAuth()` directly — no props
  passed down through the tree.

- **Modular REST API**: routes only wire URLs to controller functions;
  controllers hold business logic; models hold schema/validation. Adding a new
  resource means adding a model + controller + route file, then mounting it in
  `server.js`.

- **Blog ↔ User linking**: `Blog.author` is a Mongoose `ObjectId` with
  `ref: "User"`. Creating a blog sets `author: req.user._id`. Reading blogs uses
  `.populate("author", "name email avatar")` to embed creator info without a
  second manual query.

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env      # then edit MONGO_URI / JWT_SECRET
npm install
npm run dev                # starts on http://localhost:5000
```

Requires a running MongoDB instance (local or Atlas) — set `MONGO_URI` accordingly.

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                # starts on http://localhost:5173
```

### 3. Try it out

1. Register a new account → you're logged in immediately (token stored, user in context).
2. Click "Write" to publish a blog.
3. Visit "My Blogs" to see only your posts; edit/delete buttons appear only for the owner.
4. Log out and browse the Home feed as a guest — all blogs are publicly readable.

## API Reference

| Method | Endpoint            | Access  | Description                  |
|--------|----------------------|---------|-------------------------------|
| POST   | /api/auth/register    | Public  | Create account, returns token |
| POST   | /api/auth/login       | Public  | Login, returns token          |
| GET    | /api/auth/me          | Private | Get logged-in profile         |
| PUT    | /api/auth/me          | Private | Update profile                |
| GET    | /api/blogs            | Public  | List blogs (pagination/search)|
| GET    | /api/blogs/:id        | Public  | Get single blog               |
| GET    | /api/blogs/mine       | Private | Get logged-in user's blogs    |
| POST   | /api/blogs            | Private | Create blog                   |
| PUT    | /api/blogs/:id        | Private | Update blog (owner only)      |
| DELETE | /api/blogs/:id        | Private | Delete blog (owner only)      |

## Possible next steps

- Add refresh tokens / httpOnly cookies instead of localStorage for stronger XSS resistance.
- Add image upload (e.g. Cloudinary/S3) instead of raw cover image URLs.
- Add comments as a third linked model (Comment → Blog, Comment → User).
- Add role-based access (admin) for moderation.
