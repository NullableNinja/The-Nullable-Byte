const User = require('./models/User');
require('dotenv').config();

async function initAdmin() {
  try {
    const mongoose = require('mongoose');
    await mongoose.connect(process.env.MONGODB_URI);
    
    const adminExists = await User.findOne({ role: 'admin' });
    
    if (!adminExists) {
      const admin = new User({
        email: process.env.ADMIN_EMAIL || 'admin@thenullablebyte.com',
        password: process.env.ADMIN_PASSWORD || 'changeme123',
        name: 'Admin',
        role: 'admin'
      });
      
      await admin.save();
      console.log('✓ Admin user created');
      console.log('Email:', admin.email);
      console.log('Password:', process.env.ADMIN_PASSWORD || 'changeme123');
      console.log('⚠️  Please change the admin password after first login!');
    } else {
      console.log('Admin user already exists');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

initAdmin();
