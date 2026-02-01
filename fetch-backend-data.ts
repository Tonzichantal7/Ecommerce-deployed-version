import dotenv from 'dotenv';
dotenv.config();

import { connectDB } from './src/config/db';
import Product from './src/models/Product';
import Category from './src/models/Category';

const fetchBackendData = async () => {
  try {
    console.log('🔌 Connecting to database...');
    await connectDB();
    
    console.log('\n📂 CATEGORIES FROM DATABASE:');
    console.log('================================');
    const categories = await Category.find();
    
    if (categories.length === 0) {
      console.log('❌ No categories found in database');
    } else {
      categories.forEach((category, index) => {
        console.log(`${index + 1}. ${category.name}`);
        console.log(`   ID: ${category.id}`);
        console.log(`   Description: ${category.description || 'No description'}`);
        console.log('   ---');
      });
    }
    
    console.log('\n🛍️ PRODUCTS FROM DATABASE:');
    console.log('===============================');
    const products = await Product.find().populate('categoryId');
    
    if (products.length === 0) {
      console.log('❌ No products found in database');
    } else {
      products.forEach((product, index) => {
        console.log(`${index + 1}. ${product.name}`);
        console.log(`   ID: ${product.id}`);
        console.log(`   Price: $${product.price}`);
        console.log(`   Category: ${product.categoryId}`);
        console.log(`   In Stock: ${product.inStock ? 'Yes' : 'No'}`);
        console.log(`   Quantity: ${product.quantity}`);
        console.log(`   Description: ${product.description || 'No description'}`);
        console.log(`   Images: ${product.images?.length || 0} image(s)`);
        console.log('   ---');
      });
    }
    
    console.log(`\n📊 SUMMARY:`);
    console.log(`Total Categories: ${categories.length}`);
    console.log(`Total Products: ${products.length}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fetching data:', error);
    process.exit(1);
  }
};

fetchBackendData();