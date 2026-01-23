// src/seeds/seedProducts.ts
import Product from '../models/Product';
import Category from '../models/Category';
import User from '../models/User';
import { UserRole } from '../types';

export const seedProducts = async (): Promise<void> => {
  try {
    console.log('🌱 Seeding products...');
    
    // Get a vendor and category to associate with the product
    const vendor = await User.findOne({ role: UserRole.VENDOR });
    const category = await Category.findOne();
    
    if (!vendor || !category) {
      console.log('Vendor found:', !!vendor);
      console.log('Category found:', !!category);
      throw new Error('Vendor or category not found. Make sure to seed users and categories first.');
    }

    console.log('Using vendor ID:', vendor.id);
    console.log('Using category ID:', category.id);

    const products = [{
      name: 'Sample Product',
      description: 'A sample product description',
      price: 99.99,
      quantity: 10,
      inStock: true,
      categoryId: category.id,  // Using the virtual 'id' getter
      vendorId: vendor.id,      // Using the virtual 'id' getter
      images: ['https://via.placeholder.com/150'],
      averageRating: 0,
      reviewCount: 0
    }];

    await Product.insertMany(products);
    console.log(`✅ ${products.length} products seeded successfully`);
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    throw error;
  }
};

export default seedProducts;