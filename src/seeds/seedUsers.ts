// src/seeds/seedUsers.ts
import User from '../models/User';
import bcrypt from 'bcryptjs';
import { UserRole } from '../types';

// Get users from environment variables
const getUsersFromEnv = () => {
  return [
    {
      email: process.env.ADMIN_EMAIL || 'admin@example.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      name: process.env.ADMIN_NAME || 'Admin User',
      role: UserRole.ADMIN
    },
    {
      email: process.env.VENDOR1_EMAIL || 'vendor1@example.com',
      password: process.env.VENDOR1_PASSWORD || 'vendor123',
      name: process.env.VENDOR1_NAME || 'John Vendor',
      role: UserRole.VENDOR
    },
    {
      email: process.env.VENDOR2_EMAIL || 'vendor2@example.com',
      password: process.env.VENDOR2_PASSWORD || 'vendor123',
      name: process.env.VENDOR2_NAME || 'Jane Vendor',
      role: UserRole.VENDOR
    },
    {
      email: process.env.CUSTOMER1_EMAIL || 'customer1@example.com',
      password: process.env.CUSTOMER1_PASSWORD || 'customer123',
      name: process.env.CUSTOMER1_NAME || 'Alice Customer',
      role: UserRole.CUSTOMER
    },
    {
      email: process.env.CUSTOMER2_EMAIL || 'customer2@example.com',
      password: process.env.CUSTOMER2_PASSWORD || 'customer123',
      name: process.env.CUSTOMER2_NAME || 'Bob Customer',
      role: UserRole.CUSTOMER
    }
  ];
};

export const seedUsers = async (): Promise<void> => {
  try {
    const count = await User.countDocuments();
    if (count > 0) {
      console.log('⏭️  Users already exist, skipping...');
      return;
    }

    const users = getUsersFromEnv();

    // Hash passwords before creating users
    const hashedUsers = await Promise.all(
      users.map(async (user) => {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(user.password, salt);
        return {
          ...user,
          password: hashedPassword,
          isVerified: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };
      })
    );

    const createdUsers = await User.insertMany(hashedUsers);
    console.log(`✅ ${createdUsers.length} users seeded successfully`);
    console.log('Admin email:', process.env.ADMIN_EMAIL || 'admin@example.com');
    
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  }
};

export default seedUsers;