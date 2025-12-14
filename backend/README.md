# The Nullable Byte - Backend

Backend API server for The Nullable Byte blogging platform.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Edit `.env` and configure:
   - MongoDB connection string
   - JWT secret (generate a secure random string)
   - SMTP settings for email notifications
   - Admin credentials

4. Install and start MongoDB (if running locally):
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongodb
```

5. Initialize admin user:
```bash
node init-admin.js
```

6. Start the server:
```bash
npm run dev
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register new user (admin only)
- `GET /api/auth/me` - Get current user
- `PATCH /api/auth/me` - Update profile

### Posts
- `GET /api/posts` - Get published posts (public)
- `GET /api/posts/slug/:slug` - Get post by slug (public)
- `GET /api/posts/admin/all` - Get all posts (authenticated)
- `GET /api/posts/admin/:id` - Get post by ID (authenticated)
- `POST /api/posts` - Create post (authenticated)
- `PATCH /api/posts/:id` - Update post (authenticated)
- `DELETE /api/posts/:id` - Delete post (authenticated)
- `GET /api/posts/meta/tags` - Get all tags and categories

### Subscribers
- `POST /api/subscribers` - Subscribe to newsletter
- `GET /api/subscribers/verify/:token` - Verify subscription
- `GET /api/subscribers/unsubscribe/:token` - Unsubscribe
- `GET /api/subscribers/count` - Get subscriber count

### Media
- `POST /api/media/upload` - Upload image (authenticated)
- `POST /api/media/edit` - Crop/resize image (authenticated)
- `DELETE /api/media/:filename` - Delete image (authenticated)

### RSS
- `GET /api/rss` - Get RSS feed

## Features

- JWT authentication
- Role-based access control (admin, editor, author)
- Image upload with automatic WebP conversion
- Image cropping and resizing
- Email notifications for new posts
- Email subscription verification
- RSS feed generation
- Rate limiting
- Security headers with Helmet
- Automatic slug generation
- Read time calculation
- Post view tracking
