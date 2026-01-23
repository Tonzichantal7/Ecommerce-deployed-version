import { Router } from 'express';
import {
  createReview,
  getProductReviews,
  getUserReviews
} from '../controllers/reviewController';
import { authenticate } from '../middleware/auth';

const router = Router();

/**
 * @swagger
 * /api/reviews:
 *   post:
 *     summary: Create a review (Protected)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productId
 *               - rating
 *               - comment
 *             properties:
 *               productId:
 *                 type: string
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 */
router.post('/', authenticate, createReview);

/**
 * @swagger
 * /api/products/{productId}/reviews:
 *   get:
 *     summary: Get reviews for a product (Public)
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 */
router.get('/product/:productId', getProductReviews);

/**
 * @swagger
 * /api/reviews/me:
 *   get:
 *     summary: Get my reviews (Protected)
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 */
router.get('/me', authenticate, getUserReviews);

export default router;