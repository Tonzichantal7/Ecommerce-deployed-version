# User Creation Flow

## Security Model

### Public Registration (Anyone)
**Endpoint:** `POST /api/auth/register`

```json
{
  "email": "customer@example.com",
  "password": "password123",
  "name": "John Customer"
}
```
- **Role:** Always creates `customer` role
- **Access:** Public (no authentication required)
- **Purpose:** Allow customers to self-register

### Admin/Vendor Creation (Admin Only)
**Endpoint:** `POST /api/users`

```json
{
  "email": "vendor@example.com",
  "password": "password123",
  "name": "John Vendor",
  "role": "vendor"
}
```
- **Role:** Can create `admin`, `vendor`, or `customer`
- **Access:** Admin only (requires authentication + admin role)
- **Purpose:** Allow admins to create privileged accounts

## Default Admin Account

On first startup, the system automatically creates:
- **Email:** `admin@ecommerce.com`
- **Password:** `Admin@123`

**⚠️ IMPORTANT:** Change these credentials in `.env` for production!

```env
ADMIN_EMAIL=your-admin@company.com
ADMIN_PASSWORD=YourSecurePassword123!
```

## Workflow

1. **System starts** → Admin account seeded automatically
2. **Admin logs in** → Uses default credentials
3. **Admin creates vendors** → Via `POST /api/users` with role="vendor"
4. **Vendors log in** → Can create/manage their products
5. **Customers register** → Via `POST /api/auth/register` (always customer role)

## Testing in Swagger

1. Go to `http://localhost:8090/api-docs`
2. Login as admin using `/api/auth/login`
3. Copy the token from response
4. Click "Authorize" button (top right)
5. Enter: `Bearer <your-token>`
6. Use `POST /api/users` to create vendor accounts
