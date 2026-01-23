import { Response } from 'express';
import Review from '../models/Review';
import Product from '../models/Product';
import User from '../models/User';
import { AuthRequest } from '../types';
import { parsePagination, createPaginationResponse } from '../utils/paginationUtils';

export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId, rating, comment } = req.body;

    if (!productId || !rating || !comment) {
      res.status(400).json({ error: 'Product ID, rating, and comment are required' });
      return;
    }

    if (rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Rating must be between 1 and 5' });
      return;
    }

    const product = await Product.findOne({ id: productId });
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    const user = await User.findOne({ id: req.user!.id });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({ productId, userId: req.user!.id });
    if (existingReview) {
      res.status(409).json({ error: 'You have already reviewed this product' });
      return;
    }

    const review = await Review.create({
      productId,
      userId: req.user!.id,
      userName: user.name,
      rating,
      comment
    });

    // Update product rating
    const reviews = await Review.find({ productId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    
    await Product.findOneAndUpdate(
      { id: productId },
      { 
        averageRating: Math.round(avgRating * 10) / 10,
        reviewCount: reviews.length
      }
    );

    res.status(201).json({ review });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getProductReviews = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;
    const { page, limit } = req.query;

    const { page: pageNum, limit: limitNum, skip } = parsePagination({ 
      page: page as string | number, 
      limit: limit as string | number, 
      maxLimit: 50 
    });

    const [reviews, total] = await Promise.all([
      Review.find({ productId }).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Review.countDocuments({ productId })
    ]);

    res.status(200).json({
      reviews,
      pagination: createPaginationResponse(pageNum, limitNum, total)
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getUserReviews = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page, limit } = req.query;

    const { page: pageNum, limit: limitNum, skip } = parsePagination({ 
      page: page as string | number, 
      limit: limit as string | number, 
      maxLimit: 50 
    });

    const [reviews, total] = await Promise.all([
      Review.aggregate([
        { $match: { userId: req.user!.id } },
        { $sort: { createdAt: -1 } },
        { $skip: skip },
        { $limit: limitNum },
        {
          $lookup: {
            from: 'products',
            localField: 'productId',
            foreignField: 'id',
            as: 'product'
          }
        },
        {
          $project: {
            id: 1,
            rating: 1,
            comment: 1,
            createdAt: 1,
            productName: { $arrayElemAt: ['$product.name', 0] },
            productPrice: { $arrayElemAt: ['$product.price', 0] }
          }
        }
      ]),
      Review.countDocuments({ userId: req.user!.id })
    ]);

    res.status(200).json({
      reviews,
      pagination: createPaginationResponse(pageNum, limitNum, total)
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};