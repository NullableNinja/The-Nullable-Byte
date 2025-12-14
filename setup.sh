#!/bin/sh

echo "🚀 Setting up The Nullable Byte blogging platform..."
echo ""

# Check if Node.js is installed
if ! command -v node > /dev/null 2>&1; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✓ Node.js found: $(node --version)"

# Check if MongoDB is installed
if ! command -v mongod > /dev/null 2>&1; then
    echo "⚠️  MongoDB not found locally. Make sure you have MongoDB installed or use MongoDB Atlas."
else
    echo "✓ MongoDB found"
fi

echo ""
echo "📦 Installing backend dependencies..."
cd backend
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

echo "✓ Backend dependencies installed"

# Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo ""
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✓ .env file created"
    echo ""
    echo "⚠️  IMPORTANT: Please edit backend/.env and configure:"
    echo "   - MongoDB connection string"
    echo "   - JWT secret (generate a random string)"
    echo "   - SMTP email settings"
    echo "   - Admin credentials"
else
    echo "✓ .env file already exists"
fi

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo ""
echo "1. Edit backend/.env with your configuration"
echo "2. Start MongoDB if running locally:"
echo "   brew services start mongodb-community  (macOS)"
echo "   sudo systemctl start mongodb           (Linux)"
echo ""
echo "3. Initialize the admin user:"
echo "   cd backend && node init-admin.js"
echo ""
echo "4. Start the backend server:"
echo "   cd backend && npm run dev"
echo ""
echo "5. In a new terminal, start the frontend:"
echo "   cd frontend && python3 -m http.server 3000"
echo "   or use: npx http-server -p 3000"
echo ""
echo "6. Open your browser to:"
echo "   Frontend: http://localhost:3000"
echo "   Admin:    http://localhost:3000/admin.html"
echo ""
echo "7. Login with the credentials from your .env file"
echo ""
echo "📖 Read README.md for complete documentation"
echo ""
echo "Happy blogging! 🎉"
