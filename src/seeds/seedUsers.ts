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
    console.log('🌱 Seeding users...');
    
    const users = getUsersFromEnv();

    // Create users one by one to trigger pre-save hooks
    const createdUsers = [];
    for (const userData of users) {
      const user = new User({
        ...userData,
        isVerified: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      await user.save();
      createdUsers.push(user);
    }
    
    console.log(`✅ ${createdUsers.length} users seeded successfully`);
    console.log('Admin email:', process.env.ADMIN_EMAIL || 'admin@example.com');
    console.log('Test login with: customer1@example.com / customer123');
    
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    throw error;
  }
};

export default seedUsers;