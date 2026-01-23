// src/config/seedData.ts

import { connectDB } from './db';
import User from '../models/User';
import Product from '../models/Product';
import Category from '../models/Category';
import Cart from '../models/Cart';
import Review from '../models/Review';
import { 
  seedUsers, 
  seedCategories, 
  seedProducts, 
  seedCarts,
  seedReviews 
} from '../seeds';  // Import from index.ts

export const seedAll = async (): Promise<void> => {
  try {
    console.log('🌱 Starting database seeding...');
    await clearAllData();
    await seedUsers();
    await seedCategories();
    await seedProducts();
    await seedCarts();
    await seedReviews();
    console.log('✅ Database seeded successfully');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
};

export const clearAllData = async (): Promise<void> => {
  try {
    await User.deleteMany({});
    await Product.deleteMany({});
    await Category.deleteMany({});
    await Cart.deleteMany({});
    await Review.deleteMany({});
    console.log('✅ All data cleared');
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    throw error;
  }
};