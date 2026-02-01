import { Router } from 'express';
import {
  getProductStats,
  getTopProducts,
  getLowStockAlerts,
  getPriceDistribution,
  searchProducts,
  getAllProductsAdvanced
} from '../controllers/startsController';

const router = Router();

/**
 * @swagger
 * /api/stats/products:
 *   get:
 *     summary: Get product statistics by category
 *     tags: [Statistics]
 */
router.get('/products', getProductStats);

/**
 * @swagger
 * /api/stats/top-products:
 *   get:
 *     summary: Get top 10 most expensive products
 *     tags: [Statistics]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 */
router.get('/top-products', getTopProducts);

/**
 * @swagger
 * /api/stats/low-stock:
 *   get:
 *     summary: Get low stock alerts
 *     tags: [Statistics]
 *     parameters:
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: integer
 */
router.get('/low-stock', getLowStockAlerts);

/**
 * @swagger
 * /api/stats/price-distribution:
 *   get:
 *     summary: Get price distribution
 *     tags: [Statistics]
 */
router.get('/price-distribution', getPriceDistribution);

export default router;