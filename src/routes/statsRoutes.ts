import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { UserRole } from '../types';
import {
  getProductStats,
  getTopProducts,
  getLowStockProducts,
  getPriceDistribution,
  getRevenueByDay,
  getOrdersSummary
} from '../controllers/statsController';

const router = Router();

// Public stats endpoints
router.get('/products/stats', getProductStats);
router.get('/products/top', getTopProducts);
router.get('/products/price-distribution', getPriceDistribution);

// Protected stats endpoints
router.get('/products/low-stock', authenticate, authorize(UserRole.ADMIN, UserRole.VENDOR), getLowStockProducts);
router.get('/revenue/daily', authenticate, authorize(UserRole.ADMIN), getRevenueByDay);
router.get('/orders-summary', authenticate, authorize(UserRole.ADMIN), getOrdersSummary);

export default router;