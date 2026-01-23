// src/seeds/seedCarts.ts
import Cart from '../models/Cart';
import User from '../models/User';
import Product from '../models/Product';
import { UserRole } from '../types';

export const seedCarts = async (): Promise<void> => {
  try {
    console.log('🔍 Looking for customers...');
    const customers = await User.find({ role: UserRole.CUSTOMER });
    console.log(`Found ${customers.length} customers`);
    
    console.log('🔍 Looking for products...');
    const products = await Product.find().limit(3);
    console.log(`Found ${products.length} products`);

    if (customers.length === 0 || products.length === 0) {
      console.log('⚠️  No customers or products found. Skipping cart seeding.');
      return;
    }

    // Create a cart for the first customer with the first available product
    const cart = new Cart({
      userId: customers[0].id,  // Changed from user to userId
      items: [{
        productId: products[0].id,  // Changed from product to productId
        quantity: 1,
        price: products[0].price
      }],
      total: products[0].price
    });

    console.log('Creating cart with:', {
      userId: customers[0].id,
      items: [{
        productId: products[0].id,
        quantity: 1,
        price: products[0].price
      }],
      total: products[0].price
    });

    await cart.save();
    console.log('✅ Cart seeded successfully');
  } catch (error) {
    console.error('❌ Error in seedCarts:', error);
    // Don't throw to prevent stopping the entire seeding process
    console.log('⚠️  Continuing with other seed operations...');
  }
};

export default seedCarts;