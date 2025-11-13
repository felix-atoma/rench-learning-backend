import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Admin from '../models/Admin.js';

dotenv.config();

const setupAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to database');

    const adminCount = await Admin.countDocuments();
    
    if (adminCount === 0) {
      await Admin.create({
        name: 'Super Admin',
        email: process.env.DEFAULT_ADMIN_EMAIL,
        password: process.env.DEFAULT_ADMIN_PASSWORD,
        role: 'super-admin'
      });
      console.log('✅ Default admin created successfully');
      console.log(`📧 Email: ${process.env.DEFAULT_ADMIN_EMAIL}`);
      console.log('🔑 Password: admin123');
      console.log('⚠️  Please change the default password after first login!');
    } else {
      console.log('ℹ️  Admin already exists in database');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up admin:', error);
    process.exit(1);
  }
};

setupAdmin();