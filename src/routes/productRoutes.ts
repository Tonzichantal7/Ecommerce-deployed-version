// routes/product.ts
import { Router } from 'express';
import { 
  getAllProducts, 
  getProductById, 
  createProduct, 
  updateProduct, 
  deleteProduct,
  uploadProductImages,
  deleteProductImages,
  getProductStats,
  getTopProducts,
  getLowStockProducts,
  getPriceDistribution
} from '../controllers/productController';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validateProduct } from '../middleware/validation';
import { UserRole } from '../types';
import upload from '../config/multerConfig';

const router = Router();

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all products (Public)
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: List of products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 products:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 */
router.get('/', getAllProducts);

// Aggregation endpoints - MUST be before /:id route
router.get('/stats/overview', getProductStats);
router.get('/stats/top', getTopProducts);
router.get('/stats/low-stock', getLowStockProducts);
router.get('/stats/price-distribution', getPriceDistribution);

// Category filter route - MUST be before /:id route
router.get('/category/:categoryId', getAllProducts);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Get product by ID (Public)
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Product details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 product:
 *                   $ref: '#/components/schemas/Product'
 *       404:
 *         description: Product not found
 */
router.get('/:id', getProductById);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create product with images (Admin, Vendor)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *               - categoryId
 *               - inStock
 *               - quantity
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *                 minimum: 0
 *               description:
 *                 type: string
 *               categoryId:
 *                 type: string
 *                 format: uuid
 *               inStock:
 *                 type: boolean
 *               quantity:
 *                 type: number
 *                 minimum: 0
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *           example:
 *             name: Laptop
 *             price: 999.99
 *             description: High-performance laptop
 *             categoryId: category-uuid-here
 *             inStock: true
 *             quantity: 10
 *             images: [binary_image_data]
 *     responses:
 *       201:
 *         description: Product created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 product:
 *                   $ref: '#/components/schemas/Product'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Category not found
 */
router.post(
  '/', 
  authenticate, 
  authorize(UserRole.ADMIN, UserRole.VENDOR), 
  upload.array('images', 5), // Accept up to 5 images
  validateProduct, 
  createProduct
);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Update product with images (Admin, Owner Vendor)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *                 minimum: 0
 *               description:
 *                 type: string
 *               categoryId:
 *                 type: string
 *                 format: uuid
 *               inStock:
 *                 type: boolean
 *               quantity:
 *                 type: number
 *                 minimum: 0
 *               deleteImages:
 *                 type: array
 *                 items:
 *                   type: string
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Product updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 product:
 *                   $ref: '#/components/schemas/Product'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Product or category not found
 */
router.put(
  '/:id', 
  authenticate, 
  authorize(UserRole.ADMIN, UserRole.VENDOR), 
  upload.array('images', 5),
  validateProduct, 
  updateProduct
);

/**
 * @swagger
 * /api/products/{id}/images:
 *   post:
 *     summary: Upload additional images for a product (Admin, Owner Vendor)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Images uploaded successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Product not found
 */
router.post(
  '/:id/images',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.VENDOR),
  upload.array('images', 5),
  uploadProductImages
);

/**
 * @swagger
 * /api/products/{id}/images:
 *   delete:
 *     summary: Delete specific images from a product (Admin, Owner Vendor)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - images
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of image paths to delete
 *     responses:
 *       200:
 *         description: Images deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Product not found
 */
router.delete(
  '/:id/images',
  authenticate,
  authorize(UserRole.ADMIN, UserRole.VENDOR),
  deleteProductImages
);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Delete product (Admin, Owner Vendor)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Product deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Access denied
 *       404:
 *         description: Product not found
 */
router.delete('/:id', authenticate, authorize(UserRole.ADMIN, UserRole.VENDOR), deleteProduct);

export default router;