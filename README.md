# The Nullable Byte - Full-Featured Blogging Platform

A modern, dark-mode blogging platform with a complete backend CMS, rich text editor, image management, and email notifications.

## Features

### 🎨 Frontend
- **Paper-fu Inspired Dark Mode Design** - Beautiful, elegant, and visually pleasing
- **Responsive Layout** - Works perfectly on all devices
- **Blog Post Display** - Grid layout with featured images, tags, and metadata
- **Individual Post Pages** - Clean, readable article layout
- **Archive/Browse** - Full archive with search and filtering
- **Email Subscriptions** - Newsletter signup with verification
- **RSS Feed** - Automatic RSS feed generation
- **Smooth Animations** - Polished transitions and hover effects

### 🔧 Backend (Admin Dashboard)
- **Authentication** - Secure JWT-based login system
- **Rich Text Editor** - Quill.js with full formatting capabilities
- **Drag & Drop Image Upload** - Upload, crop, resize, and edit images inline
- **Post Management** - Create, edit, delete, and publish posts
- **Draft System** - Save drafts before publishing
- **SEO Tools** - Meta descriptions, keywords, and automatic slug generation
- **Tag & Category System** - Organize content effectively
- **View Tracking** - Automatic post view counting
- **Read Time Calculator** - Automatic reading time estimation
- **Subscriber Management** - View and manage newsletter subscribers

### 📧 Notifications
- **Email Notifications** - Automatic emails when new posts are published
- **Double Opt-in** - Email verification for subscribers
- **Unsubscribe Links** - Easy one-click unsubscribe
- **Beautiful Email Templates** - Branded, responsive email design

### 🔒 Security
- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - Bcrypt password encryption
- **Rate Limiting** - Prevents abuse
- **Helmet.js** - Security headers
- **CORS Protection** - Configurable cross-origin requests

## Tech Stack

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT for authentication
- Multer + Sharp for image processing
- Nodemailer for email
- RSS feed generation

### Frontend
- Vanilla JavaScript (no framework bloat!)
- Quill.js rich text editor
- Modern CSS with CSS Variables
- Responsive design
- Dark mode optimized

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- SMTP email account (Gmail, SendGrid, etc.)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Configure `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/nullable-byte
JWT_SECRET=your-super-secret-key-here
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@thenullablebyte.com
FRONTEND_URL=http://localhost:3000
ADMIN_EMAIL=admin@thenullablebyte.com
ADMIN_PASSWORD=changeme123
```

5. Start MongoDB:
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongodb

# Or use MongoDB Atlas (cloud)
```

6. Initialize admin user:
```bash
node init-admin.js
```

7. Start the backend server:
```bash
npm run dev
```

Backend will run on `http://localhost:5000`

### Frontend Setup

1. Open frontend directory in a local server (required for CORS):

Using Python:
```bash
cd frontend
python3 -m http.server 3000
```

Using Node.js (http-server):
```bash
cd frontend
npx http-server -p 3000
```

Using VS Code Live Server extension:
- Right-click `index.html` and select "Open with Live Server"

Frontend will be available at `http://localhost:3000`

## Usage

### Admin Access

1. Navigate to `http://localhost:3000/admin.html`
2. Login with credentials from `.env`:
   - Email: `admin@thenullablebyte.com`
   - Password: `changeme123`
3. **Important:** Change the admin password after first login!

### Creating Posts

1. Click "New Post" in the admin dashboard
2. Fill in the title, excerpt, and content
3. Use the rich text editor for formatting:
   - Headers, bold, italic, underline
   - Lists, blockquotes, code blocks
   - Links and images
   - Color and alignment options
4. Drag and drop a featured image
5. Add tags (comma-separated) and category
6. Choose status: Draft, Published, or Archived
7. Click "Save Post"

### Image Management

- **Upload**: Drag and drop or click to browse
- **Auto-processing**: Images automatically converted to WebP
- **Thumbnails**: Automatically generated
- **Inline editing**: Resize and crop images directly in the editor

### Email Notifications

When you publish a post, all verified subscribers will automatically receive an email notification with:
- Post title and featured image
- Excerpt or first 300 characters
- Link to read the full article
- Unsubscribe link

### Subscriber Management

Subscribers are managed automatically:
1. Users subscribe through the website
2. Receive verification email
3. Click link to verify
4. Get notified of new posts
5. Can unsubscribe anytime

## API Endpoints

### Public Endpoints
- `GET /api/posts` - Get published posts
- `GET /api/posts/slug/:slug` - Get single post
- `GET /api/posts/meta/tags` - Get all tags and categories
- `POST /api/subscribers` - Subscribe to newsletter
- `GET /api/subscribers/verify/:token` - Verify subscription
- `GET /api/subscribers/unsubscribe/:token` - Unsubscribe
- `GET /api/rss` - RSS feed

### Authenticated Endpoints
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `GET /api/posts/admin/all` - Get all posts (including drafts)
- `POST /api/posts` - Create post
- `PATCH /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/media/upload` - Upload image
- `POST /api/media/edit` - Edit image

## Customization

### Styling

All styles are in `/frontend/css/`:
- `styles.css` - Main blog styles
- `admin.css` - Admin dashboard styles
- `post.css` - Individual post page styles

Colors are defined as CSS variables in `styles.css`:
```css
:root {
    --bg-primary: #0f0f0f;
    --accent-primary: #4a9eff;
    /* ... etc */
}
```

### Email Templates

Edit email templates in `/backend/utils/emailService.js`

### Site Configuration

Update site name, tagline, and links in the HTML files.

## Paper-fu Design Philosophy

The "paper-fu" aesthetic emphasizes:
- **Clean typography** - Serif fonts (Georgia) for readability
- **Generous whitespace** - Breathing room around content
- **Subtle shadows** - Layered, paper-like depth
- **Elegant transitions** - Smooth, purposeful animations
- **Dark elegance** - Sophisticated dark mode with good contrast
- **Typography hierarchy** - Clear content structure
- **Minimal distractions** - Focus on the content

## Production Deployment

### Backend Deployment (Heroku, Railway, etc.)

1. Set environment variables in your hosting platform
2. Ensure MongoDB connection string is configured
3. Configure SMTP settings for email
4. Update `FRONTEND_URL` to your production domain
5. Deploy backend code

### Frontend Deployment (Netlify, Vercel, etc.)

1. Update API_URL in `/frontend/js/api.js` to your backend URL
2. Build and deploy frontend files
3. Configure custom domain if desired

### MongoDB

Consider using MongoDB Atlas for production database:
- Free tier available
- Automatic backups
- High availability

## Troubleshooting

### Email not sending
- Verify SMTP credentials in `.env`
- For Gmail, use an App Password (not regular password)
- Check firewall settings for port 587

### Images not uploading
- Check `uploads` directory permissions
- Ensure Sharp library is properly installed
- Verify file size limits (default 10MB)

### CORS errors
- Ensure `FRONTEND_URL` in `.env` matches your frontend URL
- Check that backend CORS is configured correctly

## License

MIT License - feel free to use for personal or commercial projects!

## Credits

Built with ❤️ by NullableNinja

---

**Now go write something amazing! 🚀**
