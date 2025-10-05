# Restaurant E-Commerce Platform - Professional Documentation

## 🚀 Project Overview

A full-featured restaurant e-commerce platform built with React, TypeScript, Vite, and Supabase. This application supports multiple database backends, features a comprehensive admin panel, supports bKash payments, and includes authentication, shopping cart, orders, reservations, and product reviews.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Database Configuration](#-database-configuration)
- [Environment Variables](#-environment-variables)
- [Admin Access](#-admin-access)
- [Application Routes](#-application-routes)
- [Database Schema](#-database-schema)
- [Edge Functions](#-edge-functions)
- [Installation](#-installation)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)

---

## ✨ Features

### Customer Features
- **User Authentication**: Register, login, and logout functionality
- **Product Browsing**: View menu items by category with search and filters
- **Shopping Cart**: Add, update, and remove items from cart
- **Checkout System**: Complete order with delivery information
- **bKash Payment**: Pay orders using bKash mobile banking
- **Order Tracking**: View order status and history
- **Reservations**: Book tables for specific dates and times
- **Product Reviews**: Rate and review products
- **Responsive Design**: Mobile-friendly interface

### Admin Features
- **Dashboard Overview**: View statistics and metrics
- **Order Management**: View, update, and track all orders
- **Payment Verification**: Verify or reject bKash payment submissions
- **Menu Management**: Add, edit, and delete products and categories
- **Reservation Management**: View and manage table reservations
- **User Management**: View and manage user accounts
- **Role-Based Access Control**: Secure admin-only access

---

## 🛠 Tech Stack

### Frontend
- **React 18.3.1** - UI framework
- **TypeScript** - Type safety
- **Vite 5.4.2** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

### Backend & Database
- **Supabase** - Primary database (PostgreSQL)
- **SQLite** - Alternative database (better-sqlite3)
- **MongoDB** - Alternative database
- **JSON Files** - Alternative local storage

### Edge Functions
- **Supabase Edge Functions** - Serverless functions for:
  - Checkout processing
  - Product management
  - Payment verification
  - Notification sending

---

## 💾 Database Configuration

This application supports multiple database backends. Configure the database in `config.json`:

### Current Configuration (Supabase)
```json
{
  "database": "supabase",
  "databaseOptions": {
    "supabase": {
      "enabled": true
    },
    "sqlite": {
      "enabled": false,
      "filename": "restaurant.db"
    },
    "mongodb": {
      "enabled": false,
      "uri": "mongodb://localhost:27017/restaurant"
    },
    "json": {
      "enabled": false,
      "dataDir": "./data"
    }
  }
}
```

### Switching Databases

**To use SQLite:**
```json
{
  "database": "sqlite",
  "databaseOptions": {
    "supabase": { "enabled": false },
    "sqlite": {
      "enabled": true,
      "filename": "restaurant.db"
    }
  }
}
```

**To use MongoDB:**
```json
{
  "database": "mongodb",
  "databaseOptions": {
    "supabase": { "enabled": false },
    "mongodb": {
      "enabled": true,
      "uri": "mongodb://localhost:27017/restaurant"
    }
  }
}
```

**To use JSON files:**
```json
{
  "database": "json",
  "databaseOptions": {
    "supabase": { "enabled": false },
    "json": {
      "enabled": true,
      "dataDir": "./data"
    }
  }
}
```

---

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://0ec90b57d6e95fcbda19832f.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Admin Configuration
# Comma-separated list of admin emails
VITE_ADMIN_EMAILS=nafijrahaman2026@gmail.com,nafijthepro@gmail.com

# Default admin password (used for manual admin account setup)
VITE_ADMIN_PASSWORD=nafijpro++
```

### Environment Variables Explained

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | `https://xxxxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous/public key | `eyJhbGci...` |
| `VITE_ADMIN_EMAILS` | Comma-separated admin emails | `email1@gmail.com,email2@gmail.com` |
| `VITE_ADMIN_PASSWORD` | Default admin password | `nafijpro++` |

---

## 👨‍💼 Admin Access

### Admin Credentials

**Admin Emails:**
- `nafijrahaman2026@gmail.com`
- `nafijthepro@gmail.com`

**Admin Password:**
- `nafijpro++`

### Adding Multiple Admins

You can add multiple admin accounts by updating the `VITE_ADMIN_EMAILS` environment variable:

```env
VITE_ADMIN_EMAILS=email1@gmail.com,email2@gmail.com,email3@gmail.com
```

**How it works:**
1. When a user signs up with an email in the `VITE_ADMIN_EMAILS` list, they are automatically assigned the `admin` role
2. Admins have full access to the admin dashboard and all management features
3. The system checks emails case-insensitively

### Creating Admin Accounts

**Option 1: Sign up normally**
1. Go to `/login` route
2. Click "Sign Up"
3. Use one of the admin emails (e.g., `nafijrahaman2026@gmail.com`)
4. Use the admin password: `nafijpro++`
5. Your account will automatically be created with admin privileges

**Option 2: Manual database setup**
If you need to manually set an existing user as admin:
1. Access your Supabase dashboard
2. Go to Table Editor → profiles
3. Find the user by email
4. Change the `role` column from `customer` to `admin`

---

## 🗺 Application Routes

### Public Routes (No Authentication Required)

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | HomePage | Landing page with featured products |
| `/menu` | MenuPage | Browse all products and menu items |
| `/contact` | ContactPage | Contact form and restaurant information |
| `/login` | LoginPage | User login and registration |

### Protected Routes (Authentication Required)

| Route | Component | Description |
|-------|-----------|-------------|
| `/cart` | CartPage | Shopping cart with item management |
| `/checkout` | CheckoutPage | Order checkout and payment |
| `/reservation` | ReservationPage | Table reservation booking |
| `/profile` | AdminDashboard | User profile (redirects to admin if admin) |

### Admin Routes (Admin Role Required)

| Route | Component | Description |
|-------|-----------|-------------|
| `/admin` | AdminDashboard | Admin dashboard overview |
| `/admin?view=overview` | AdminDashboard | Dashboard statistics |
| `/admin?view=orders` | OrdersManagement | Manage all orders |
| `/admin?view=payments` | PaymentsManagement | Verify bKash payments |
| `/admin?view=menu` | MenuManagement | Manage products and categories |
| `/admin?view=reservations` | ReservationsManagement | Manage table reservations |
| `/admin?view=users` | UsersManagement | Manage user accounts |

### Route Navigation

The application uses a custom navigation system with `onNavigate` prop:

```typescript
// Navigate to a route
onNavigate('home')      // Go to homepage
onNavigate('menu')      // Go to menu page
onNavigate('cart')      // Go to cart
onNavigate('admin')     // Go to admin dashboard
onNavigate('login')     // Go to login page
```

---

## 🗄 Database Schema

### Tables

#### 1. profiles
User profile information linked to authentication
```sql
- id: uuid (PK, references auth.users)
- email: text
- full_name: text
- phone: text
- role: text ('customer' | 'admin')
- created_at: timestamptz
- updated_at: timestamptz
```

#### 2. categories
Product categories for menu organization
```sql
- id: uuid (PK)
- name: text (unique)
- description: text
- display_order: int
- created_at: timestamptz
```

#### 3. products
Restaurant menu items/products
```sql
- id: uuid (PK)
- category_id: uuid (FK → categories)
- name: text
- description: text
- price: decimal(10,2)
- image_url: text
- is_available: boolean
- is_featured: boolean
- created_at: timestamptz
- updated_at: timestamptz
```

#### 4. cart_items
Shopping cart for authenticated users
```sql
- id: uuid (PK)
- user_id: uuid (FK → auth.users)
- product_id: uuid (FK → products)
- quantity: int
- created_at: timestamptz
- updated_at: timestamptz
```

#### 5. orders
Customer order records
```sql
- id: uuid (PK)
- user_id: uuid (FK → auth.users)
- order_number: text (unique)
- status: text ('pending' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled')
- total_amount: decimal(10,2)
- customer_name: text
- customer_email: text
- customer_phone: text
- delivery_address: text
- notes: text
- items: jsonb
- shipping_info: jsonb
- payment_status: text ('pending' | 'paid' | 'cancelled')
- order_status: text
- created_at: timestamptz
- updated_at: timestamptz
```

#### 6. order_items
Individual items within each order
```sql
- id: uuid (PK)
- order_id: uuid (FK → orders)
- product_id: uuid (FK → products)
- product_name: text
- product_price: decimal(10,2)
- quantity: int
- subtotal: decimal(10,2)
- created_at: timestamptz
```

#### 7. reservations
Table booking system
```sql
- id: uuid (PK)
- user_id: uuid (FK → auth.users)
- customer_name: text
- customer_email: text
- customer_phone: text
- reservation_date: date
- reservation_time: time
- guest_count: int
- status: text ('pending' | 'confirmed' | 'cancelled' | 'completed')
- special_requests: text
- created_at: timestamptz
- updated_at: timestamptz
```

#### 8. payments
Payment transaction records (bKash)
```sql
- id: uuid (PK)
- order_id: uuid (FK → orders)
- payment_method: text (default: 'bkash')
- bkash_number: text
- transaction_id: text
- amount: decimal(10,2)
- status: text ('pending' | 'verified' | 'rejected' | 'failed')
- verified_by: uuid (FK → auth.users)
- verified_at: timestamptz
- rejection_reason: text
- created_at: timestamptz
- updated_at: timestamptz
```

#### 9. reviews
Product reviews and ratings
```sql
- id: uuid (PK)
- product_id: uuid (FK → products)
- user_id: uuid (FK → auth.users)
- rating: int (1-5)
- comment: text
- created_at: timestamptz
```

### Row Level Security (RLS)

All tables have RLS enabled with the following policies:

**Customer Policies:**
- View their own data (orders, cart, reservations, payments)
- Create their own records
- Update their own pending records
- Cannot view other users' data

**Admin Policies:**
- View all records across all tables
- Full CRUD operations on all tables
- Verify/reject payments
- Update order statuses

**Public Policies:**
- Anyone can view products and categories
- Anyone can create orders and payments (for guest checkout)

---

## ⚡ Edge Functions

### 1. checkout
**Path:** `supabase/functions/checkout/index.ts`

Processes order checkout and creates order records.

**Endpoint:** `POST /functions/v1/checkout`

### 2. products
**Path:** `supabase/functions/products/index.ts`

Manages product CRUD operations.

**Endpoint:** `POST /functions/v1/products`

### 3. verify-payment
**Path:** `supabase/functions/verify-payment/index.ts`

Verifies bKash payment submissions.

**Endpoint:** `POST /functions/v1/verify-payment`

### 4. send-notification
**Path:** `supabase/functions/send-notification/index.ts`

Sends email/SMS notifications to customers.

**Endpoint:** `POST /functions/v1/send-notification`

---

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account (if using Supabase)
- MongoDB instance (if using MongoDB)

### Steps

1. **Clone the repository**
```bash
git clone <repository-url>
cd project
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
Create a `.env` file with the required variables (see [Environment Variables](#-environment-variables))

4. **Configure database**
Edit `config.json` to select your database backend (see [Database Configuration](#-database-configuration))

5. **Run database migrations** (if using Supabase)
Migrations are automatically applied when the app initializes, or you can apply them manually through Supabase dashboard.

6. **Start development server**
```bash
npm run dev
```

7. **Build for production**
```bash
npm run build
```

---

## 🎯 Usage

### For Customers

1. **Browse Products**
   - Visit the homepage or menu page
   - Filter by category
   - View product details

2. **Add to Cart**
   - Click "Add to Cart" on any product
   - Adjust quantities in cart page
   - Proceed to checkout

3. **Place Order**
   - Fill in delivery information
   - Submit bKash payment details
   - Receive order confirmation

4. **Make Reservation**
   - Go to Reservations page
   - Select date, time, and guest count
   - Submit reservation request

### For Admins

1. **Access Admin Dashboard**
   - Login with admin credentials
   - Navigate to `/admin` or click profile icon

2. **Manage Orders**
   - View all orders
   - Update order status
   - Track deliveries

3. **Verify Payments**
   - Review pending bKash payments
   - Verify or reject payment submissions
   - Add rejection reasons if needed

4. **Manage Menu**
   - Add new products
   - Edit existing products
   - Set product availability
   - Manage categories

5. **Manage Reservations**
   - View all table reservations
   - Confirm or cancel reservations
   - Update reservation status

6. **Manage Users**
   - View all registered users
   - Update user roles
   - Monitor user activity

---

## 📚 API Documentation

### Authentication API

**Sign Up**
```typescript
import { signUp } from './lib/auth';

await signUp(email, password, fullName);
```

**Sign In**
```typescript
import { signIn } from './lib/auth';

await signIn(email, password);
```

**Sign Out**
```typescript
import { signOut } from './lib/auth';

await signOut();
```

**Get Current User**
```typescript
import { getCurrentUser } from './lib/auth';

const user = await getCurrentUser();
```

**Check if Admin**
```typescript
import { isAdmin } from './lib/auth';

const admin = await isAdmin();
```

### Cart API

**Add to Cart**
```typescript
import { addToCart } from './lib/cart';

await addToCart(productId, quantity, userId);
```

**Get Cart Items**
```typescript
import { getCartItems } from './lib/cart';

const items = await getCartItems(userId);
```

**Update Cart Item**
```typescript
import { updateCartItem } from './lib/cart';

await updateCartItem(cartItemId, quantity);
```

**Remove from Cart**
```typescript
import { removeFromCart } from './lib/cart';

await removeFromCart(cartItemId);
```

**Clear Cart**
```typescript
import { clearCart } from './lib/cart';

await clearCart(userId);
```

### Database API

All database operations go through the database adapter system:

```typescript
import { useDatabase } from './lib/database/context';

const db = useDatabase();

// Get products
const products = await db.getProducts();

// Create order
const order = await db.createOrder(orderData);

// Get user orders
const orders = await db.getUserOrders(userId);
```

---

## 🔒 Security Features

1. **Row Level Security (RLS)**
   - All tables protected with RLS policies
   - Users can only access their own data
   - Admins have elevated permissions

2. **Environment Variables**
   - Sensitive data stored in `.env`
   - Never committed to version control
   - Accessed through `import.meta.env`

3. **Role-Based Access Control**
   - Admin role checked on frontend and backend
   - Protected routes redirect unauthorized users
   - Admin operations require admin role

4. **Password Security**
   - Passwords hashed by Supabase Auth
   - Never stored in plain text
   - Password reset available

5. **SQL Injection Prevention**
   - Parameterized queries
   - Supabase client prevents SQL injection
   - Input validation

---

## 🚀 Deployment

### Build the Project
```bash
npm run build
```

### Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod
```

### Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Environment Variables for Production
Make sure to set all environment variables in your hosting platform:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_ADMIN_EMAILS`
- `VITE_ADMIN_PASSWORD`

---

## 📞 Support

For issues or questions:
- Check documentation files in the project
- Review database migrations in `supabase/migrations/`
- Check API usage guides: `CART_API_USAGE.md`, `PRODUCTS_API_USAGE.md`
- Review deployment guide: `DEPLOYMENT.md`
- Contact: [nafijthepro@gmail.com](mailto:nafijthepro@gmail.com)
- Phone: 88019********

---

## 📝 License

This project is proprietary and confidential.

---

## 🎉 Credits

Built with ❤️ by [Nafij Rahaman](https://nafij.vercel.app)

**Contact:**
- Website: [nafij.vercel.app](https://nafij.vercel.app)
- Email: [nafijthepro@gmail.com](mailto:nafijthepro@gmail.com)
- Phone: 88019********
- Facebook: [facebook.com/nafijrahaman2023](https://facebook.com/nafijrahaman2023)
- Instagram: [@nafijrahaman](https://instagram.com/nafijrahaman)
- Twitter: [@nafijrahaman](https://twitter.com/nafijrahaman)

**Admin Contacts:**
- nafijrahaman2026@gmail.com
- nafijthepro@gmail.com

**Default Admin Password:** nafijpro++
