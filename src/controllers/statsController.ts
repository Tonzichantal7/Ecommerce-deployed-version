import { Request, Response } from 'express';
import Product from '../models/Product';
import Category from '../models/Category';

export const getProductStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: '$categoryId',
          totalProducts: { $sum: 1 },
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' },
          totalStock: { $sum: '$quantity' }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: 'id',
          as: 'category'
        }
      },
      {
        $unwind: { path: '$category', preserveNullAndEmptyArrays: true }
      },
      {
        $project: {
          categoryId: '$_id',
          categoryName: '$category.name',
          totalProducts: 1,
          avgPrice: { $round: ['$avgPrice', 2] },
          minPrice: 1,
          maxPrice: 1,
          totalStock: 1
        }
      }
    ]);

    res.json({ stats });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTopProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    
    const topProducts = await Product.find()
      .sort({ price: -1 })
      .limit(limit)
      .select('id name price categoryId averageRating reviewCount');

    res.json({ products: topProducts });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getLowStockProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const threshold = parseInt(req.query.threshold as string) || 10;
    
    const lowStockProducts = await Product.find({
      quantity: { $lte: threshold },
      inStock: true
    })
    .sort({ quantity: 1 })
    .select('id name quantity price vendorId');

    res.json({ products: lowStockProducts, threshold });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPriceDistribution = async (req: Request, res: Response): Promise<void> => {
  try {
    const distribution = await Product.aggregate([
      {
        $bucket: {
          groupBy: '$price',
          boundaries: [0, 50, 100, 200, 500, 1000, Infinity],
          default: 'Other',
          output: {
            count: { $sum: 1 },
            products: { $push: { id: '$id', name: '$name', price: '$price' } }
          }
        }
      }
    ]);

    res.json({ distribution });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};