import { Response } from 'express';
import Product from '../models/Product';
import { AuthRequest } from '../types';

export const getProductStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const statsByCategory = await Product.aggregate([
      {
        $group: {
          _id: '$categoryId',
          totalProducts: { $sum: 1 },
          avgPrice: { $avg: '$price' },
          minPrice: { $min: '$price' },
          maxPrice: { $max: '$price' }
        }
      }
    ]);

    res.status(200).json({ statsByCategory });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getTopProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;

    const topProducts = await Product.find()
      .sort({ price: -1 })
      .limit(limit);

    res.status(200).json({ topProducts });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getLowStockAlerts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const threshold = parseInt(req.query.threshold as string) || 5;

    const lowStockProducts = await Product.find({ quantity: { $lte: threshold } })
      .sort({ quantity: 1 });

    res.status(200).json({ 
      threshold,
      products: lowStockProducts,
      count: lowStockProducts.length
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getPriceDistribution = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const distribution = await Product.aggregate([
      {
        $bucket: {
          groupBy: '$price',
          boundaries: [0, 50, 100, 250, 500, 1000, Infinity],
          default: 'Other',
          output: { count: { $sum: 1 } }
        }
      }
    ]);

    res.status(200).json({ priceDistribution: distribution });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const searchProducts = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (!q) {
      res.status(400).json({ error: 'Search query is required' });
      return;
    }

    const results = await Product.find({
      $text: { $search: q as string }
    })
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments({
      $text: { $search: q as string }
    });

    res.status(200).json({
      results,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllProductsAdvanced = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy as string || 'createdAt';
    const sortOrder = req.query.order === 'asc' ? 1 : -1;

    const filter: any = {};
    if (req.query.categoryId) filter.categoryId = req.query.categoryId;
    if (req.query.inStock !== undefined) filter.inStock = req.query.inStock === 'true';
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = parseFloat(req.query.minPrice as string);
      if (req.query.maxPrice) filter.price.$lte = parseFloat(req.query.maxPrice as string);
    }

    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder;

    const products = await Product.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};