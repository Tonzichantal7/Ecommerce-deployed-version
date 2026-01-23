// src/config/db.ts
import mongoose from 'mongoose';
import { seedAll } from './seedData';

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(process.env.MONGO_URL!);
    console.log('MongoDB connected');

    // Seed database in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Seeding database...');
      try {
        await seedAll();
        console.log('Database seeded successfully');
      } catch (error) {
        console.error('Error seeding database:', error);
      }
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};