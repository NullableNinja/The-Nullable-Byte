# The Nullable Byte - Project Structure

```
The-Nullable-Byte/
│
├── backend/                          # Node.js Backend API
│   ├── models/                       # MongoDB Models
│   │   ├── User.js                   # User model (auth)
│   │   ├── Post.js                   # Blog post model
│   │   └── Subscriber.js             # Email subscriber model
│   │
│   ├── routes/                       # API Routes
│   │   ├── auth.js                   # Authentication endpoints
│   │   ├── posts.js                  # Post CRUD operations
│   │   ├── subscribers.js            # Subscription management
│   │   ├── media.js                  # Image upload/editing
│   │   └── rss.js                    # RSS feed generation
│   │
│   ├── middleware/
│   │   └── auth.js                   # JWT authentication middleware
│   │
│   ├── utils/
│   │   └── emailService.js           # Email notification service
│   │
│   ├── uploads/                      # Uploaded images (auto-created)
│   │
│   ├── server.js                     # Main Express server
│   ├── init-admin.js                 # Admin user initialization
│   ├── package.json                  # Backend dependencies
│   ├── .env.example                  # Environment variables template
│   ├── .env                          # Your config (not in git)
│   └── README.md                     # Backend documentation
│
├── frontend/                         # Frontend Website
│   ├── css/
│   │   ├── styles.css                # Main blog styles (paper-fu dark mode)
│   │   ├── admin.css                 # Admin dashboard styles
│   │   └── post.css                  # Individual post page styles
│   │
│   ├── js/
│   │   ├── api.js                    # API helper functions
│   │   ├── blog.js                   # Blog page functionality
│   │   ├── admin.js                  # Admin dashboard logic
│   │   └── post.js                   # Individual post page
│   │
│   ├── index.html                    # Homepage (blog listing)
│   ├── post.html                     # Individual post view
│   ├── archive.html                  # Full archive/browse
│   └── admin.html                    # Admin dashboard
│
├── README.md                         # Main documentation
├── QUICKSTART.md                     # Quick setup guide
└── setup.sh                          # Automated setup script

```

## Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     THE NULLABLE BYTE                        │
└─────────────────────────────────────────────────────────────┘

┌─────────────────┐         ┌──────────────────┐         ┌─────────────┐
│                 │         │                  │         │             │
│   FRONTEND      │◄───────►│   BACKEND API    │◄───────►│  MongoDB    │
│   (Static)      │  HTTP   │   (Node.js)      │  Store  │  Database   │
│                 │         │                  │         │             │
└─────────────────┘         └──────────────────┘         └─────────────┘
        │                            │
        │                            │
        ▼                            ▼
┌─────────────────┐         ┌──────────────────┐
│                 │         │                  │
│   Blog Posts    │         │  Email Service   │
│   Admin Panel   │         │  (Nodemailer)    │
│   Subscriptions │         │                  │
│                 │         └──────────────────┘
└─────────────────┘                  │
                                     │
                                     ▼
                            ┌──────────────────┐
                            │                  │
                            │   Subscribers    │
                            │   (via SMTP)     │
                            │                  │
                            └──────────────────┘
```

## User Flows

### Public User (Reader)
```
Visit Blog → Browse Posts → Read Article → Subscribe to Newsletter
                 ↓
           Filter by Tags/Categories
```

### Subscriber
```
Subscribe → Verify Email → Receive Notifications → Read New Posts
                                    ↓
                              Unsubscribe (optional)
```

### Admin/Author
```
Login → Create Post → Add Images → Format Content → Publish
   ↓          ↓            ↓             ↓            ↓
Manage   Edit Posts    Drag/Drop    Rich Editor  Notify Subscribers
```

## Technology Stack

### Backend
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Image Processing**: Multer + Sharp
- **Email**: Nodemailer
- **Security**: Helmet.js, bcryptjs, CORS, Rate Limiting

### Frontend
- **Core**: Vanilla JavaScript (ES6+)
- **Editor**: Quill.js (WYSIWYG)
- **Styling**: Modern CSS (No preprocessors)
- **Design**: Custom Paper-fu Dark Theme

## Key Features

### 🎨 Design
- Dark mode optimized
- Paper-fu aesthetic (clean, elegant, typography-focused)
- Responsive (mobile, tablet, desktop)
- Smooth animations and transitions

### ✍️ Content Management
- Rich text editor (Quill.js)
- Drag & drop image upload
- Image cropping and resizing
- Draft/Publish/Archive workflow
- Auto-save functionality
- SEO optimization (meta tags, slugs)

### 📧 Email System
- Newsletter subscriptions
- Double opt-in verification
- Automatic post notifications
- Beautiful HTML email templates
- One-click unsubscribe

### 🔒 Security
- JWT authentication
- Password hashing (bcrypt)
- Rate limiting
- Security headers (Helmet)
- CORS protection
- Input validation

### 📊 Analytics
- Post view tracking
- Subscriber count
- Read time calculation
- Popular tags/categories

### 🔌 Integrations
- RSS feed generation
- Social media ready
- SEO friendly URLs
- Open Graph meta tags
```

## API Architecture

```
PUBLIC ENDPOINTS (No Auth Required)
├── GET  /api/posts                   # List published posts
├── GET  /api/posts/slug/:slug        # Get single post
├── GET  /api/posts/meta/tags         # Get all tags/categories
├── POST /api/subscribers             # Subscribe to newsletter
├── GET  /api/subscribers/verify/:token    # Verify subscription
├── GET  /api/subscribers/unsubscribe/:token  # Unsubscribe
└── GET  /api/rss                     # RSS feed

AUTHENTICATED ENDPOINTS (Require JWT Token)
├── AUTH
│   ├── POST /api/auth/login          # Login
│   ├── GET  /api/auth/me             # Get current user
│   └── PATCH /api/auth/me            # Update profile
│
├── POSTS (Admin/Author)
│   ├── GET    /api/posts/admin/all   # List all posts (including drafts)
│   ├── GET    /api/posts/admin/:id   # Get single post by ID
│   ├── POST   /api/posts             # Create new post
│   ├── PATCH  /api/posts/:id         # Update post
│   └── DELETE /api/posts/:id         # Delete post
│
└── MEDIA (Admin/Author)
    ├── POST   /api/media/upload      # Upload image
    ├── POST   /api/media/edit        # Crop/resize image
    └── DELETE /api/media/:filename   # Delete image
```
