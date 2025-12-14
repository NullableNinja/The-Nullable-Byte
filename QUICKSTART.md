# Quick Start Guide

## Instant Setup (5 minutes)

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` and set:
- `MONGODB_URI` - Your MongoDB connection string
- `JWT_SECRET` - Any long random string
- `SMTP_*` settings - Your email credentials
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` - Your admin login

### 3. Start MongoDB
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongodb

# Or use MongoDB Atlas cloud database
```

### 4. Initialize Admin
```bash
node init-admin.js
```

### 5. Start Backend
```bash
npm run dev
```

Backend running at `http://localhost:5000` ✓

### 6. Start Frontend (New Terminal)
```bash
cd ../frontend
python3 -m http.server 3000
```

Frontend running at `http://localhost:3000` ✓

### 7. Access Admin Panel
Open: `http://localhost:3000/admin.html`

Login with your admin credentials from `.env`

## Your First Blog Post

1. **Login** to admin panel
2. Click **"New Post"**
3. **Write** your title and content using the rich editor
4. **Drag & drop** a featured image
5. Add **tags** and **category**
6. Set status to **"Published"**
7. Click **"Save Post"**

Done! Your post is live at `http://localhost:3000` 🎉

## Testing Email Notifications

### Using Gmail SMTP

1. Go to Google Account Settings
2. Enable 2-Factor Authentication
3. Generate an App Password
4. Use in `.env`:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
```

### Test Subscription

1. Go to `http://localhost:3000`
2. Enter email in subscription form
3. Click "Subscribe"
4. Check email for verification link
5. Click verify link
6. Publish a new post
7. Check email for notification

## Common Issues

### "Cannot connect to MongoDB"
- Make sure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Try: `mongodb://localhost:27017/nullable-byte`

### "Email not sending"
- Use Gmail App Password (not regular password)
- Check SMTP settings
- Verify port 587 is not blocked

### "CORS error"
- Make sure `FRONTEND_URL` in backend `.env` matches your frontend URL
- Frontend must run on `http://localhost:3000`

### "Images not uploading"
- Check that `uploads` directory exists in backend
- Verify file size is under 10MB
- Ensure Sharp library installed correctly

## Production Checklist

- [ ] Change admin password
- [ ] Generate secure JWT_SECRET
- [ ] Use MongoDB Atlas for database
- [ ] Configure production SMTP
- [ ] Update FRONTEND_URL to production domain
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Configure backup strategy

## Need Help?

Check the full `README.md` for complete documentation!
