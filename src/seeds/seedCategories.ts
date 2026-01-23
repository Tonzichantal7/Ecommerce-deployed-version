// src/seeds/seedCategories.ts
import Category from '../models/Category';

export const seedCategories = async (): Promise<void> => {
  try {
    const count = await Category.countDocuments();
    if (count > 0) {
      console.log('⏭️  Categories already exist, skipping...');
      return;
    }

    const categories = await Category.insertMany([
      { name: 'Electronics', description: 'Electronic devices and gadgets' },
      { name: 'Clothing', description: 'Fashion and apparel' },
      { name: 'Books', description: 'Physical and digital books' },
      { name: 'Home & Kitchen', description: 'Home and kitchen items' },
      { name: 'Sports', description: 'Sports equipment and accessories' }
    ]);

    console.log(`✅ ${categories.length} categories seeded successfully`);
  } catch (error) {
    console.error('❌ Error seeding categories:', error);
    throw error;
  }
};

export default seedCategories;