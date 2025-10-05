# Admin Setup Guide

## Quick Admin Access

### Default Admin Credentials

**Admin Emails:**
- `nafijrahaman2026@gmail.com`
- `nafijthepro@gmail.com`

**Admin Password:**
- `nafijpro++`

---

## How to Create Admin Accounts

### Step 1: Configure Environment Variables

The admin emails are configured in the `.env` file:

```env
VITE_ADMIN_EMAILS=nafijrahaman2026@gmail.com,nafijthepro@gmail.com
VITE_ADMIN_PASSWORD=nafijpro++
```

### Step 2: Sign Up as Admin

1. Navigate to the application: `http://localhost:5173`
2. Click on "Login" or go to `/login` route
3. Click "Sign Up" tab
4. Enter one of the admin emails (e.g., `nafijrahaman2026@gmail.com`)
5. Enter the admin password: `nafijpro++`
6. Enter your full name
7. Click "Sign Up"

**The system will automatically assign the `admin` role to your account!**

---

## Adding More Admins

### Method 1: Environment Variable (Recommended)

Edit the `.env` file and add more emails to the comma-separated list:

```env
VITE_ADMIN_EMAILS=nafijrahaman2026@gmail.com,nafijthepro@gmail.com,newadmin@gmail.com,anotheradmin@gmail.com
```

**Then:**
1. Restart the development server
2. New users signing up with these emails will automatically become admins

### Method 2: Manual Database Update

If you need to promote an existing user to admin:

1. Access your Supabase dashboard
2. Go to **Table Editor** → **profiles**
3. Find the user by their email
4. Click on the `role` field for that user
5. Change from `customer` to `admin`
6. Save the change

---

## How Admin Authentication Works

### Signup Flow

```typescript
// When a user signs up, the system checks if their email is in the admin list
const role = isAdminEmail(email) ? 'admin' : 'customer';

// The role is then saved to the profiles table
await supabase.from('profiles').insert({
  id: user.id,
  email,
  full_name: fullName,
  role  // 'admin' or 'customer'
});
```

### Login Flow

```typescript
// When a user logs in, the system fetches their profile
const user = await getCurrentUser();

// Check if user has admin role
if (user?.role === 'admin') {
  // Grant access to admin dashboard
}
```

---

## Admin Dashboard Access

### Accessing the Dashboard

**Once logged in as admin:**

1. Click on your profile icon in the header
2. You'll be redirected to `/admin` route
3. Or directly navigate to `http://localhost:5173` and change page to `admin`

### Admin Dashboard Features

The admin dashboard has the following sections:

| Section | Description | Features |
|---------|-------------|----------|
| **Overview** | Dashboard statistics | View total orders, payments, products, reservations, and users |
| **Orders** | Order management | View all orders, update status, track deliveries |
| **Payments** | Payment verification | Verify/reject bKash payments, view payment history |
| **Menu** | Product management | Add/edit/delete products, manage categories |
| **Reservations** | Reservation management | View/update table reservations |
| **Users** | User management | View all users, manage roles |

---

## Testing Admin Access

### Test Checklist

- [ ] Admin can access `/admin` route
- [ ] Admin can view dashboard statistics
- [ ] Admin can view all orders
- [ ] Admin can update order status
- [ ] Admin can verify bKash payments
- [ ] Admin can add/edit products
- [ ] Admin can manage categories
- [ ] Admin can view all reservations
- [ ] Admin can view all users
- [ ] Non-admin users cannot access admin routes

### Test Steps

1. **Create an admin account**
   ```
   Email: nafijrahaman2026@gmail.com
   Password: nafijpro++
   Name: Admin User
   ```

2. **Login with admin credentials**
   - Go to `/login`
   - Enter admin email and password
   - Click "Login"

3. **Access admin dashboard**
   - Click profile icon or navigate to admin
   - Verify you can see the admin panel

4. **Test admin features**
   - View dashboard stats
   - Create a test product
   - Update an order status
   - Verify a payment

5. **Test access control**
   - Logout
   - Create a regular customer account
   - Try to access `/admin` route
   - Should be denied access

---

## Security Notes

### Role-Based Access Control

- Only users with `role = 'admin'` can access admin features
- Admin role is checked on both frontend and backend
- All admin operations require authentication
- RLS policies ensure data security

### Password Security

- Admin password is stored in `.env` (development only)
- In production, use strong unique passwords
- Passwords are hashed by Supabase Auth
- Never commit `.env` file to version control

### Environment Variables Security

- `.env` file is in `.gitignore`
- Never expose admin emails in client code
- Use environment variables for sensitive data
- Set environment variables in production hosting platform

---

## Production Deployment

### Setting Admin in Production

1. **Set environment variables in your hosting platform:**
   ```
   VITE_ADMIN_EMAILS=nafijrahaman2026@gmail.com,nafijthepro@gmail.com
   VITE_ADMIN_PASSWORD=your-secure-password
   ```

2. **Update admin password for production:**
   - Use a strong, unique password
   - Don't use the default `nafijpro++` password
   - Store securely in environment variables

3. **Create admin accounts:**
   - Sign up with admin emails
   - Use the production admin password
   - Accounts will automatically have admin role

---

## Troubleshooting

### Issue: Can't access admin dashboard

**Solutions:**
- Verify you're logged in
- Check that your email is in `VITE_ADMIN_EMAILS`
- Verify your profile has `role = 'admin'` in database
- Clear browser cache and login again

### Issue: Admin role not assigned on signup

**Solutions:**
- Verify `.env` file has `VITE_ADMIN_EMAILS` set
- Check email is spelled correctly (case-insensitive)
- Restart development server after changing `.env`
- Manually update role in database as fallback

### Issue: Environment variables not working

**Solutions:**
- Ensure variables start with `VITE_` prefix
- Restart development server after changes
- Check `.env` file is in project root
- Verify no syntax errors in `.env` file

---

## Summary

**Quick Setup:**
1. Admin emails are: `nafijrahaman2026@gmail.com`, `nafijthepro@gmail.com`
2. Admin password is: `nafijpro++`
3. Sign up with these credentials to get admin access
4. Add more admins by updating `VITE_ADMIN_EMAILS` in `.env`

**Key Points:**
- Admin role is automatically assigned based on email
- Multiple admins supported via comma-separated emails
- Full admin dashboard with all management features
- Secure role-based access control
- Works with any database backend (Supabase, SQLite, MongoDB, JSON)

**Need Help?**
Created by: [Nafij Rahaman](https://nafij.vercel.app)
Contact: [nafijthepro@gmail.com](mailto:nafijthepro@gmail.com)
Phone: 88019********
