# Quick Start Guide

## 🚀 Getting Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Access the Application
Open your browser and go to: **http://localhost:5173**

---

## 👨‍💼 Admin Quick Access

### Admin Login Credentials

**Emails:**
- `nafijrahaman2026@gmail.com`
- `nafijthepro@gmail.com`

**Password:**
- `nafijpro++`

### Create Admin Account

1. Go to http://localhost:5173
2. Click "Login" → "Sign Up"
3. Use admin email: `nafijrahaman2026@gmail.com`
4. Use admin password: `nafijpro++`
5. Enter your name
6. Click Sign Up
7. You now have admin access!

### Access Admin Dashboard

- After login, click your profile icon
- Or navigate to the admin section in the app
- Or change the route to `/admin`

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `READMEPRO.MD` | Complete documentation |
| `ADMIN_SETUP.md` | Detailed admin setup guide |
| `DATABASE_CONFIG.md` | Database configuration guide |
| `config.json` | App and database settings |
| `.env` | Environment variables (admin emails, passwords) |

---

## 🔧 Configuration

### Database Setup

**Current:** Supabase (default)

**To change database:**
Edit `config.json` and set `database` to:
- `"supabase"` - PostgreSQL cloud database
- `"sqlite"` - Local SQLite database
- `"mongodb"` - MongoDB database
- `"json"` - JSON file storage

### Add More Admins

Edit `.env` file:
```env
VITE_ADMIN_EMAILS=admin1@gmail.com,admin2@gmail.com,admin3@gmail.com
```

Restart the dev server after changes.

---

## 🎯 Key Features

✅ User authentication (signup/login)
✅ Product browsing and search
✅ Shopping cart
✅ Order checkout
✅ bKash payment integration
✅ Table reservations
✅ Product reviews
✅ Admin dashboard
✅ Order management
✅ Payment verification
✅ Menu management
✅ User management

---

## 📞 Support

**Admin Contacts:**
- nafijrahaman2026@gmail.com
- nafijthepro@gmail.com

**Documentation:**
- Full docs: `READMEPRO.MD`
- Admin setup: `ADMIN_SETUP.md`
- Database setup: `DATABASE_CONFIG.md`

---

## 🏗 Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

---

**Happy Coding! 🎉**

---

**Created by:** [Nafij Rahaman](https://nafij.vercel.app)
**Contact:** [nafijthepro@gmail.com](mailto:nafijthepro@gmail.com)
**Phone:** 88019********
