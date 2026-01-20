# E-Commerce API

Node.js REST API with authentication, RBAC, and CRUD operations for Categories, Products, and Cart.

## Features

- JWT Authentication
- Role-Based Access Control (Admin, Vendor, Customer)
- Categories CRUD (Public read, Protected write)
- Products CRUD (Public read, Protected write, Vendor ownership)
- Cart Management (Fully authenticated)
- UUID for all IDs
- Input validation (no negative prices/quantities)
- Secure file uploads (profile pictures, product images) with 1MB limit and image-only validation
- Email notifications (welcome, password reset/changed, order placed/status updates)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`:
```
PORT=8090
MONGO_URL=mongodb://localhost:27017/E_commerce
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=7d

# Email (Nodemailer)
EMAIL_USER=your_smtp_user_or_gmail
EMAIL_PASS=your_smtp_password_or_app_password
```

3. Run the server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- POST /api/auth/register - Register new user
- POST /api/auth/login - Login user
- GET /api/auth/profile - Get user profile (Protected)
- POST /api/auth/profile/picture - Upload profile picture (multipart/form-data, field: `file`) (Protected)
- POST /api/auth/forgot-password - Request password reset
- POST /api/auth/reset-password - Reset password with token
- POST /api/auth/change-password - Change password (Protected)
- POST /api/auth/logout - Logout (Protected)

### Users (Admin only)
- GET /api/users - Get all users
- GET /api/users/:id - Get user by ID
- PUT /api/users/:id - Update user
- DELETE /api/users/:id - Delete user

### Categories
- GET /api/categories - Get all categories (Public)
- GET /api/categories/:id - Get category by ID (Public)
- POST /api/categories - Create category (Admin only)
- PUT /api/categories/:id - Update category (Admin only)
- DELETE /api/categories/:id - Delete category (Admin only)

### Products
- GET /api/products - Get all products (Public)
- GET /api/products/:id - Get product by ID (Public)
- POST /api/products - Create product (Admin, Vendor)
- PUT /api/products/:id - Update product (Admin, Vendor - own products only)
- DELETE /api/products/:id - Delete product (Admin, Vendor - own products only)
- POST /api/products/:id/images - Upload product images (Admin, Owner Vendor) (multipart/form-data, field: `images[]`)
- DELETE /api/products/:id/images - Delete specific product images (Admin, Owner Vendor) with body `{ "images": ["/uploads/products/filename.jpg"] }`

### Cart
- GET /api/cart - Get user cart (Protected)
- POST /api/cart/items - Add item to cart (Protected)
- PUT /api/cart/items/:itemId - Update cart item (Protected)
- DELETE /api/cart/items/:itemId - Remove item from cart (Protected)
- DELETE /api/cart - Clear cart (Protected)

## User Roles

### Admin
- Full access to all resources
- Manage users, categories, products
- Access all protected endpoints

### Vendor
- Create products
- Update/delete own products only
- View categories and products
- Cannot manage users or categories

### Customer
- View categories and products
- Manage own cart
- Manage own profile
- Cannot create or manage products

## Request Examples

### Register
```json
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "role": "customer"
}
```

### Login
```json
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

### Create Category
```json
POST /api/categories
Authorization: Bearer <token>
{
  "name": "Electronics",
  "description": "Electronic devices"
}
```

### Create Product
```json
POST /api/products
Authorization: Bearer <token>
{
  "name": "Laptop",
  "price": 999.99,
  "description": "High-performance laptop",
  "categoryId": "uuid-here",
  "inStock": true,
  "quantity": 10
}
```

### Add to Cart
```json
POST /api/cart/items
Authorization: Bearer <token>
{
  "productId": "uuid-here",
  "quantity": 2
}
```

## Error Handling

All endpoints return appropriate HTTP status codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 500: Internal Server Error

## Validation Rules

- Prices cannot be negative
- Quantities cannot be negative
- Cart quantities must be greater than zero
- All IDs use UUID format

## File Uploads

- Static files are served from `/uploads` (e.g., `http://localhost:8090/uploads/products/<filename>`)
- Allowed file types: images only (jpeg, jpg, png, gif)
- Maximum file size: 1MB per file
- On product/user deletion, related images are automatically cleaned up

## Email Notifications

Emails are sent for important events. Failures are logged and do not crash the API.
- Welcome email on registration
- Password reset email on request (contains reset token only)
- Password changed confirmation
- Order placed confirmation
- Order status updates (confirmed, shipped, delivered, cancelled)
