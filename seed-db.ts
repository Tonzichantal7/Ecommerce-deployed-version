import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from './src/config/db';
import { seedAll } from './src/config/seedData';

const runSeed = async () => {
  try {
    console.log('🔌 Connecting to database...');
    await connectDB();
    
    console.log('🌱 Starting database seeding...');
    await seedAll();
    
    console.log('✅ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

runSeed();