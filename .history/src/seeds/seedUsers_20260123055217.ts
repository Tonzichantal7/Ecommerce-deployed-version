import mongoose from 'mongoose';
import User from '../models/User';
import { UserRole } from '../types';
import dotenv from 'dotenv';

dotenv.config();

const users = [
  {
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Admin User',
    role: UserRole.ADMIN
  },
  {
    email: 'vendor1@example.com',
    password: 'vendor123',
    name: 'John Vendor',
    role: UserRole.VENDOR
  },
  {
    email: 'vendor2@example.com',
    password: 'vendor123',
    name: 'Jane Vendor',
    role: UserRole.VENDOR
  },
  {
    email: 'customer1@example.com',
    password: 'customer123',
    name: 'Alice Customer',
    role: UserRole.CUSTOMER
  },
  {
    email: 'customer2@example.com',
    password: 'customer123',
    name: 'Bob Customer',
    role: UserRole.CUSTOMER
  }
];

async function seedUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URL!);
    console.log('Connected to MongoDB');

    // Clear existing users
    await User.deleteMany({});
    console.log('Cleared existing users');

    // Create new users
    const createdUsers = await User.create(users);
    console.log(`Created ${createdUsers.length} users`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seedUsers();
}