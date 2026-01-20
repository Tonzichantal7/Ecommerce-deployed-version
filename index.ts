import express from 'express';
import cors, { CorsOptions } from 'cors';
import fs from 'fs';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';

import { connectDB } from './src/config/db';
import { seedAdmin } from './src/config/seed';
import { swaggerSpec } from './src/config/swagger';

import authRoutes from './src/routes/authRoutes';
import userRoutes from './src/routes/userRoutes';
import categoryRoutes from './src/routes/categoryRoutes';
import productRoutes from './src/routes/productRoutes';
import cartRoutes from './src/routes/cartRoutes';
import orderRoutes, { adminRouter as orderAdminRoutes } from './src/routes/orderRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8090;

/* =======================
   CORS CONFIGURATION
======================= */
const allowedOrigins = [
  'http://localhost:8090',
  'http://localhost:3000',
  'https://ecommerce-deployed-version.onrender.com',
];

const corsOptions: CorsOptions = {
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) {
      cb(null, true);
    } else {
      cb(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());

/* =======================
   ROOT ROUTE
======================= */
app.get('/', (req, res) => {
  res.json({
    message: 'E-Commerce API',
    version: '1.0.0',
    documentation: '/api-docs',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      categories: '/api/categories',
      products: '/api/products',
      cart: '/api/cart',
      orders: '/api/orders',
      adminOrders: '/api/admin/orders',
    },
  });
});

/* =======================
   SWAGGER DOCS
======================= */
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/* =======================
   ROUTES
======================= */
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', orderAdminRoutes);

/* =======================
   UPLOADS FOLDER
======================= */
try {
  fs.mkdirSync('uploads', { recursive: true });
} catch (e) {
  console.error('Failed to ensure uploads directory:', e);
}
app.use('/uploads', express.static('uploads'));

/* =======================
   ERROR HANDLER
======================= */
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

/* =======================
   START SERVER
======================= */
connectDB().then(async () => {
  await seedAdmin();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
  });
});

export default app;
