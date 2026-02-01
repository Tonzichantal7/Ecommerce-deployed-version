import { Request, Response } from 'express';
import Product from '../models/Product';
import Category from '../models/Category';
import Order from '../models/Order';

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
// Revenue by day (last 30 days)
export const getRevenueByDay = async (req: Request, res: Response): Promise<void> => {
  try {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - 29);

    const revenueAgg = await Order.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to }, status: { $ne: 'cancelled' } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: "$totalAmount" } } },
      { $sort: { _id: 1 } }
    ]);

    const map: Record<string, number> = {};
    revenueAgg.forEach((r: any) => { map[r._id] = r.revenue; });

    const results: { date: string; revenue: number }[] = [];
    for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().slice(0, 10);
      results.push({ date: key, revenue: map[key] || 0 });
    }

    res.json(results);
  } catch (error) {
    console.error('getRevenueByDay error', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Orders summary
export const getOrdersSummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalRevenueAgg = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } }
    ]);
    const totalRevenue = totalRevenueAgg[0]?.total || 0;
    const cancelled = await Order.countDocuments({ status: 'cancelled' });

    res.json({ totalOrders, totalRevenue, cancelled });
  } catch (error) {
    console.error('getOrdersSummary error', error);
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