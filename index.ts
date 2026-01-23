import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { connectDB } from './src/config/db';
import { seedAll } from './src/config/seedData';
import { swaggerSpec } from './src/config/swagger';

// Import routes
import authRoutes from './src/routes/authRoutes';
import userRoutes from './src/routes/userRoutes';
import categoryRoutes from './src/routes/categoryRoutes';
import productRoutes from './src/routes/productRoutes';
import cartRoutes from './src/routes/cartRoutes';
import orderRoutes, { adminRouter as orderAdminRoutes } from './src/routes/orderRoutes';
import reviewRoutes from './src/routes/reviewRoutes';
import statsRoutes from './src/routes/statsRoutes';

const app = express();
const PORT = process.env.PORT || 8090;

// Middleware
app.use(cors());
app.use(express.json());

// Swagger UI
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, { explorer: true })
);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin/orders', orderAdminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/stats', statsRoutes);

// Connect to DB and start server
connectDB()
  .then(async () => {
    // Seed database
    try {
      if (process.env.NODE_ENV === 'development') {
        await seedAll();
        console.log('✅ Database seeded successfully');
      }
    } catch (error) {
      console.error('❌ Error seeding database:', error);
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📚 Swagger docs available at http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((error) => {
    console.error('❌ Failed to connect to database:', error);
    process.exit(1);
  });

export default app;