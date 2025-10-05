# Deployment Guide

This guide covers deploying your restaurant e-commerce website to production.

## Prerequisites

- Node.js 18+ installed
- Supabase project set up
- Git repository

## Environment Variables

Your application requires the following environment variables in `.env`:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

These are automatically configured in your Supabase project.

## Database Setup

All database tables and security policies are already created via Supabase migrations. The schema includes:

- User profiles with admin roles
- Products and categories
- Shopping cart
- Orders and payments
- Reservations
- Customer reviews

## Frontend Deployment

### Option 1: Netlify

1. Connect your Git repository to Netlify
2. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Add environment variables in Netlify dashboard
4. Deploy

### Option 2: Vercel

1. Import your project to Vercel
2. Configure:
   - Framework preset: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
3. Add environment variables
4. Deploy

### Option 3: Static Hosting

Build and upload to any static hosting:

```bash
npm run build
# Upload contents of 'dist' folder to your hosting
```

## Security Checklist

- [x] RLS enabled on all database tables
- [x] Authentication required for sensitive operations
- [x] Input validation on all forms
- [x] HTTPS enforced (via hosting provider)
- [x] Environment variables secured
- [x] API keys not exposed in client code

## Post-Deployment Steps

### 1. Create Admin User

After deployment, create an admin account:

1. Sign up as a regular user
2. Update the user's role in Supabase:

```sql
UPDATE profiles
SET role = 'admin'
WHERE email = 'your-admin-email@example.com';
```

### 2. Add Initial Products

Use the admin dashboard to add your restaurant's menu items:

1. Login as admin
2. Navigate to Admin Dashboard
3. Add categories and products

### 3. Configure Payment Method

The app uses bKash for payments. Make sure:

- Your bKash merchant account is active
- Payment verification process is set up
- Admin can verify transactions

### 4. Test Key Functionality

- [ ] User registration and login
- [ ] Browse menu and add to cart
- [ ] Complete checkout process
- [ ] Make reservations
- [ ] Submit reviews
- [ ] Admin dashboard access
- [ ] Dark mode toggle

## Monitoring

### Application Logs

- Frontend errors: Check browser console
- Backend errors: Check Supabase logs

### Database Health

Monitor via Supabase dashboard:
- Database size
- API usage
- Active connections

## Optimization Tips

### Performance

1. Images are served from Pexels CDN
2. Code splitting via Vite
3. CSS optimized with Tailwind
4. Lazy loading implemented

### SEO

- Meta tags configured in `index.html`
- Open Graph tags for social sharing
- Sitemap recommended for production

## Troubleshooting

### Build Fails

```bash
# Clear cache and rebuild
rm -rf node_modules dist
npm install
npm run build
```

### Database Connection Issues

- Verify environment variables are set correctly
- Check Supabase project is active
- Ensure RLS policies are properly configured

### Authentication Problems

- Confirm Supabase Auth is enabled
- Check email confirmation settings
- Verify redirect URLs in Supabase dashboard

## Support

For issues specific to:
- **Frontend**: Check browser console
- **Database**: Review Supabase logs
- **Deployment**: Contact your hosting provider

## Production URLs

Once deployed, update these in your code:
- Open Graph image URLs
- Canonical URLs
- Contact information

## Maintenance

### Regular Tasks

- Monitor database size
- Review user feedback
- Update menu items
- Process reservations
- Verify payments

### Updates

```bash
# Pull latest changes
git pull origin main

# Install dependencies
npm install

# Build and deploy
npm run build
```

## Features Included

- [x] User authentication (email/password)
- [x] Product catalog with categories
- [x] Shopping cart (local + server-synced)
- [x] Checkout with bKash payment
- [x] Table reservations
- [x] Customer reviews and ratings
- [x] Admin dashboard
- [x] Dark/light mode
- [x] Responsive design
- [x] SEO optimization
- [x] Form validation
- [x] Error handling
- [x] Email notifications (logging)

The application is production-ready with all core e-commerce features implemented!

---

**Created by:** [Nafij Rahaman](https://nafij.vercel.app)
**Contact:** [nafijthepro@gmail.com](mailto:nafijthepro@gmail.com)
**Phone:** 88019********
