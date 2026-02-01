// src/seeds/seedCategories.ts
import Category from '../models/Category';

export const seedCategories = async (): Promise<void> => {
  try {
    console.log('🌱 Seeding categories...');
    
    const categories = await Category.insertMany([
      { name: 'Men', description: 'Men\'s clothing and accessories' },
      { name: 'Women', description: 'Women\'s clothing and accessories' },
      { name: 'Shoes', description: 'Footwear for all' },
      { name: 'Bags', description: 'Bags and accessories' },
      { name: 'Electronics', description: 'Electronic devices and gadgets' }
    ]);

    console.log(`✅ ${categories.length} categories seeded successfully`);
  } catch (error) {
    console.error('❌ Error seeding categories:', error);
    throw error;
  }
};

export default seedCategories;