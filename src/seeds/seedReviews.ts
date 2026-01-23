// src/seeds/seedReviews.ts
import Review, { IReview } from '../models/Review';
import Product from '../models/Product';
import User from '../models/User';
import { UserRole } from '../types';

export const seedReviews = async (): Promise<IReview[]> => {
  try {
    const count = await Review.countDocuments();
    if (count > 0) {
      console.log('⏭️  Reviews already exist, skipping...');
      return [];
    }

    // Get customers and products
    const customers = await User.find({ role: UserRole.CUSTOMER });
    const products = await Product.find();

    if (customers.length === 0 || products.length === 0) {
      console.log('⚠️  No customers or products found. Skipping review seeding.');
      return [];
    }

    // Create reviews
    const reviewPromises = [];
    const comments = [
      'Great product, highly recommended!',
      'Good value for money',
      'Excellent quality and fast delivery',
      'Not bad, but could be better',
      'Amazing product, exceeded expectations',
      'Decent product for the price',
      'Outstanding quality and service'
    ];

    for (const product of products) {
      const numReviews = Math.floor(Math.random() * 3) + 1; // 1-3 reviews per product

      for (let j = 0; j < numReviews; j++) {
        const customer = customers[j % customers.length];
        const reviewData = {
          id: Math.random().toString(36).substring(2, 9),
          productId: product.id,
          userId: customer.id,
          userName: customer.name,
          rating: Math.floor(Math.random() * 5) + 1, // 1-5 stars
          comment: comments[Math.floor(Math.random() * comments.length)]
        };
        reviewPromises.push(Review.create(reviewData));
      }
    }

    const createdReviews = await Promise.all(reviewPromises);
    console.log(`✅ Created ${createdReviews.length} reviews`);

    // Update product ratings
    for (const product of products) {
      const productReviews = await Review.find({ productId: product.id });
      if (productReviews.length > 0) {
        const avgRating = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
        await Product.findOneAndUpdate(
          { id: product.id }, // Changed from _id to id
          { 
            $set: {
              averageRating: Math.round(avgRating * 10) / 10,
              reviewCount: productReviews.length
            }
          }
        );
      }
    }

    console.log('✅ Updated product ratings');
    return createdReviews.flat();
  } catch (error) {
    console.error('❌ Error in seedReviews:', error);
    // Don't throw to prevent stopping the entire seeding process
    console.log('⚠️  Continuing with other seed operations...');
    return [];
  }
};

export default seedReviews;