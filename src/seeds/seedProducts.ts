// src/seeds/seedProducts.ts
import Product from '../models/Product';
import Category from '../models/Category';
import User from '../models/User';
import { UserRole } from '../types';

export const seedProducts = async (): Promise<void> => {
  try {
    console.log('🌱 Seeding products...');
    
    // Get a vendor and categories to associate with the products
    const vendor = await User.findOne({ role: UserRole.VENDOR });
    const categories = await Category.find();
    
    if (!vendor || categories.length === 0) {
      console.log('Vendor found:', !!vendor);
      console.log('Categories found:', categories.length);
      throw new Error('Vendor or categories not found. Make sure to seed users and categories first.');
    }

    console.log('Using vendor ID:', vendor.id);
    console.log('Found categories:', categories.length);

    const products = [
      {
        name: 'Classic White T-Shirt',
        description: 'Comfortable cotton t-shirt perfect for everyday wear',
        price: 29.99,
        quantity: 50,
        inStock: true,
        categoryId: categories[0]?.id || categories[0]?._id,
        vendorId: vendor.id,
        images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'],
        averageRating: 4.5,
        reviewCount: 128,
        isFeatured: true
      },
      {
        name: 'Elegant Summer Dress',
        description: 'Beautiful summer dress for special occasions',
        price: 79.99,
        quantity: 30,
        inStock: true,
        categoryId: categories[1]?.id || categories[0]?.id,
        vendorId: vendor.id,
        images: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400'],
        averageRating: 4.8,
        reviewCount: 95,
        isFeatured: true
      },
      {
        name: 'Denim Jeans',
        description: 'Classic denim jeans with modern fit',
        price: 89.99,
        quantity: 25,
        inStock: true,
        categoryId: categories[0]?.id || categories[0]?._id,
        vendorId: vendor.id,
        images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=400'],
        averageRating: 4.3,
        reviewCount: 67,
        isFeatured: false
      },
      {
        name: 'Leather Jacket',
        description: 'Premium leather jacket for style and comfort',
        price: 199.99,
        quantity: 15,
        inStock: true,
        categoryId: categories[0]?.id || categories[0]?._id,
        vendorId: vendor.id,
        images: ['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400'],
        averageRating: 4.7,
        reviewCount: 43,
        isFeatured: true
      },
      {
        name: 'Casual Sneakers',
        description: 'Comfortable sneakers for daily activities',
        price: 69.99,
        quantity: 40,
        inStock: true,
        categoryId: categories[2]?.id || categories[0]?.id,
        vendorId: vendor.id,
        images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=400'],
        averageRating: 4.4,
        reviewCount: 156,
        isFeatured: true
      },
      {
        name: 'Designer Handbag',
        description: 'Elegant handbag perfect for any occasion',
        price: 149.99,
        quantity: 20,
        inStock: true,
        categoryId: categories[3]?.id || categories[0]?.id,
        vendorId: vendor.id,
        images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400'],
        averageRating: 4.6,
        reviewCount: 89,
        isFeatured: true
      }
    ];

    await Product.insertMany(products);
    console.log(`✅ ${products.length} products seeded successfully`);
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    throw error;
  }
};

export default seedProducts;