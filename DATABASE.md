# Database Configuration and Switching Guide

## 📋 Overview

This application supports **4 different database backends**:

1. **Supabase** (PostgreSQL) - Cloud-hosted, production-ready ✅ Default
2. **SQLite** - Local file-based database
3. **MongoDB** - NoSQL document database
4. **JSON** - Simple JSON file storage

You can switch between databases by editing the `config.json` file.

---

## 🔧 Current Configuration

**Active Database:** Supabase (PostgreSQL)

**Configuration File:** `config.json`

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

---

## 🗄️ Database Options

### 1. Supabase (PostgreSQL) ⭐ Recommended for Production

**Best for:**
- Production applications
- Cloud-hosted data
- Multi-user applications
- Real-time features
- Row Level Security (RLS)

**Features:**
- ✅ Cloud-hosted PostgreSQL
- ✅ Built-in authentication
- ✅ Row Level Security
- ✅ Real-time subscriptions
- ✅ Automatic backups
- ✅ RESTful API
- ✅ Dashboard UI

**Configuration:**

```json
{
  "database": "supabase",
  "databaseOptions": {
    "supabase": {
      "enabled": true
    }
  }
}
```

**Environment Variables Required:**

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**Migration Files:** `supabase/migrations/*.sql`

---

### 2. SQLite (Local File Database)

**Best for:**
- Development and testing
- Single-user applications
- Offline-first apps
- Local prototyping

**Features:**
- ✅ Zero configuration
- ✅ No server required
- ✅ Fast read/write
- ✅ Single file storage
- ⚠️ Not suitable for multi-user production

**Configuration:**

```json
{
  "database": "sqlite",
  "databaseOptions": {
    "supabase": {
      "enabled": false
    },
    "sqlite": {
      "enabled": true,
      "filename": "restaurant.db"
    }
  }
}
```

**Setup:**

```bash
# SQLite is already installed via better-sqlite3 package
npm install  # if not already installed
```

**Database File Location:** `./restaurant.db` (created automatically)

**Notes:**
- Database file is created automatically on first run
- Change `filename` to use a different database file
- File-based, so easy to backup (just copy the .db file)

---

### 3. MongoDB (NoSQL Document Database)

**Best for:**
- Document-based data models
- Flexible schemas
- Large-scale applications
- Applications requiring horizontal scaling

**Features:**
- ✅ Flexible schema
- ✅ JSON-like documents
- ✅ Powerful query language
- ✅ Horizontal scaling
- ⚠️ Requires MongoDB server

**Configuration:**

```json
{
  "database": "mongodb",
  "databaseOptions": {
    "supabase": {
      "enabled": false
    },
    "mongodb": {
      "enabled": true,
      "uri": "mongodb://localhost:27017/restaurant"
    }
  }
}
```

**Setup:**

1. **Install MongoDB locally:**
   ```bash
   # macOS
   brew install mongodb-community
   brew services start mongodb-community

   # Ubuntu
   sudo apt-get install mongodb
   sudo systemctl start mongodb

   # Windows
   # Download from https://www.mongodb.com/try/download/community
   ```

2. **Or use MongoDB Atlas (Cloud):**
   ```json
   {
     "mongodb": {
       "enabled": true,
       "uri": "mongodb+srv://username:password@cluster.mongodb.net/restaurant"
     }
   }
   ```

3. **Verify MongoDB is running:**
   ```bash
   mongosh  # or mongo
   ```

**Database:** `restaurant` (created automatically)

**Collections:** Created automatically based on your data models

---

### 4. JSON (File-Based Storage)

**Best for:**
- Quick prototyping
- Very small applications
- Testing and demos
- No database server available

**Features:**
- ✅ Zero configuration
- ✅ Human-readable files
- ✅ Easy to inspect and edit
- ⚠️ Not suitable for production
- ⚠️ No concurrent user support
- ⚠️ Poor performance with large datasets

**Configuration:**

```json
{
  "database": "json",
  "databaseOptions": {
    "supabase": {
      "enabled": false
    },
    "json": {
      "enabled": true,
      "dataDir": "./data"
    }
  }
}
```

**Setup:**
- No setup required
- Data directory created automatically
- JSON files created for each data type

**Data Files Created:**
```
./data/
├── users.json
├── products.json
├── orders.json
├── categories.json
├── cart_items.json
├── reservations.json
└── payments.json
```

**Notes:**
- Each file contains an array of records
- Easy to backup (just copy the ./data folder)
- Can manually edit JSON files if needed

---

## 🔄 How to Switch Databases

### Step 1: Edit config.json

Open `config.json` in your project root and change the `database` field:

```json
{
  "database": "your-choice-here"
}
```

Options: `"supabase"`, `"sqlite"`, `"mongodb"`, or `"json"`

### Step 2: Update Database Options

Set the chosen database to `enabled: true` and others to `enabled: false`:

**Example - Switching to SQLite:**

```json
{
  "database": "sqlite",
  "databaseOptions": {
    "supabase": {
      "enabled": false
    },
    "sqlite": {
      "enabled": true,
      "filename": "restaurant.db"
    },
    "mongodb": {
      "enabled": false
    },
    "json": {
      "enabled": false
    }
  }
}
```

### Step 3: Configure Database-Specific Settings

**For Supabase:**
- Ensure `.env` has correct `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

**For SQLite:**
- Set `filename` to your desired database file name

**For MongoDB:**
- Set `uri` to your MongoDB connection string

**For JSON:**
- Set `dataDir` to your desired data directory

### Step 4: Restart the Application

```bash
# Stop the dev server (Ctrl+C)
# Then restart
npm run dev
```

The application will automatically initialize the selected database.

---

## 📊 Database Comparison

| Feature | Supabase | SQLite | MongoDB | JSON |
|---------|----------|--------|---------|------|
| **Setup Complexity** | Medium | Easy | Medium | Easy |
| **Server Required** | No (Cloud) | No | Yes | No |
| **Multi-User** | ✅ Yes | ❌ No | ✅ Yes | ❌ No |
| **Production Ready** | ✅ Yes | ⚠️ Limited | ✅ Yes | ❌ No |
| **Authentication** | ✅ Built-in | ❌ DIY | ❌ DIY | ❌ DIY |
| **Real-time** | ✅ Yes | ❌ No | ⚠️ Change Streams | ❌ No |
| **Backup** | ✅ Automatic | Manual | Manual | Manual |
| **Cost** | Free tier | Free | Free/Paid | Free |
| **Performance** | High | High | High | Low |
| **Best For** | Production | Development | Scale | Prototyping |

---

## 🚀 Quick Switch Examples

### Development → Production

**From:** JSON or SQLite (development)
**To:** Supabase (production)

```json
{
  "database": "supabase",
  "databaseOptions": {
    "supabase": { "enabled": true },
    "sqlite": { "enabled": false },
    "mongodb": { "enabled": false },
    "json": { "enabled": false }
  }
}
```

**Migration:** Export data from dev database and import to Supabase

---

### Testing → Local Development

**From:** Supabase (testing)
**To:** SQLite (local dev)

```json
{
  "database": "sqlite",
  "databaseOptions": {
    "supabase": { "enabled": false },
    "sqlite": { "enabled": true, "filename": "dev.db" }
  }
}
```

---

## 🔍 Database Adapter System

The application uses a **Database Adapter Pattern** that abstracts database operations:

```
Application Code
      ↓
Database Context
      ↓
Database Adapter Interface
      ↓
┌─────────┬──────────┬──────────┬──────────┐
│ Supabase│  SQLite  │ MongoDB  │   JSON   │
│ Adapter │  Adapter │ Adapter  │ Adapter  │
└─────────┴──────────┴──────────┴──────────┘
```

**Files:**
- `src/lib/database/types.ts` - Interface definitions
- `src/lib/database/supabase-adapter.ts` - Supabase implementation
- `src/lib/database/sqlite-adapter.ts` - SQLite implementation
- `src/lib/database/mongodb-adapter.ts` - MongoDB implementation
- `src/lib/database/json-adapter.ts` - JSON implementation
- `src/lib/database/context.tsx` - React context provider
- `src/lib/database/index.ts` - Database initialization

**All database operations use the same interface:**

```typescript
interface DatabaseAdapter {
  initialize(): Promise<void>;

  // Products
  getProducts(): Promise<Product[]>;
  getProductById(id: string): Promise<Product | null>;
  createProduct(product: Partial<Product>): Promise<Product>;
  updateProduct(id: string, updates: Partial<Product>): Promise<void>;
  deleteProduct(id: string): Promise<void>;

  // Orders
  createOrder(order: Partial<Order>): Promise<Order>;
  getUserOrders(userId: string): Promise<Order[]>;
  getAllOrders(): Promise<Order[]>;
  updateOrderStatus(orderId: string, status: string): Promise<void>;

  // ... and more
}
```

---

## 📝 Data Migration

### Exporting Data

**From Supabase:**
```bash
# Use Supabase Dashboard
# Go to Table Editor → Export
# Or use SQL:
```

```sql
COPY products TO '/tmp/products.csv' CSV HEADER;
```

**From SQLite:**
```bash
sqlite3 restaurant.db ".dump" > backup.sql
```

**From MongoDB:**
```bash
mongoexport --db restaurant --collection products --out products.json
```

**From JSON:**
```bash
# Simply copy the ./data directory
cp -r ./data ./data-backup
```

### Importing Data

**To Supabase:**
- Use Supabase Dashboard → Table Editor → Import
- Or use SQL INSERT statements

**To SQLite:**
```bash
sqlite3 restaurant.db < backup.sql
```

**To MongoDB:**
```bash
mongoimport --db restaurant --collection products --file products.json
```

**To JSON:**
- Manually edit JSON files in `./data` directory

---

## 🛡️ Security Considerations

### Supabase
- ✅ Row Level Security (RLS) enabled
- ✅ Built-in authentication
- ✅ API keys in environment variables
- ✅ Automatic security updates

### SQLite
- ⚠️ File permissions important
- ⚠️ No built-in user authentication
- ⚠️ Manual security implementation needed
- 💡 Use for single-user or trusted environments

### MongoDB
- ⚠️ Configure authentication
- ⚠️ Set up access control
- ⚠️ Use connection string with credentials
- 💡 Follow MongoDB security checklist

### JSON
- ⚠️ No security features
- ⚠️ Files readable by anyone with file access
- ⚠️ No encryption
- 💡 Only for development/prototyping

---

## 🧪 Testing with Different Databases

### Test All Databases

```bash
# Test with Supabase (default)
npm run dev

# Test with SQLite
# 1. Edit config.json → set database to "sqlite"
# 2. npm run dev

# Test with MongoDB
# 1. Start MongoDB: mongod
# 2. Edit config.json → set database to "mongodb"
# 3. npm run dev

# Test with JSON
# 1. Edit config.json → set database to "json"
# 2. npm run dev
```

### Verify Database Works

1. ✅ Application starts without errors
2. ✅ Can view products on menu page
3. ✅ Can add items to cart
4. ✅ Can create an order
5. ✅ Admin can access dashboard
6. ✅ Data persists after restart

---

## 🐛 Troubleshooting

### Issue: "Database not initialized"

**Solution:**
- Ensure `config.json` exists in project root
- Verify database type is spelled correctly
- Restart the application

### Issue: Supabase connection fails

**Solutions:**
- Check `.env` file has correct `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Verify Supabase project is active
- Check internet connection
- Verify API keys haven't expired

### Issue: SQLite file not found

**Solutions:**
- Check `filename` in config.json
- Ensure write permissions in directory
- Database file will be created automatically on first run

### Issue: MongoDB connection refused

**Solutions:**
- Verify MongoDB server is running: `mongosh`
- Check connection URI in config.json
- Ensure MongoDB is listening on correct port
- Check firewall settings

### Issue: JSON files not created

**Solutions:**
- Check `dataDir` in config.json
- Ensure write permissions
- Directory and files created automatically on first write

### Issue: Database switch doesn't take effect

**Solutions:**
- **Restart the development server** (most common fix)
- Clear browser cache
- Check for syntax errors in config.json
- Verify both `database` field and `enabled` flags are correct

---

## 📚 Additional Resources

### Supabase
- Documentation: https://supabase.com/docs
- Dashboard: https://app.supabase.com

### SQLite
- Documentation: https://www.sqlite.org/docs.html
- better-sqlite3: https://github.com/WiseLibs/better-sqlite3

### MongoDB
- Documentation: https://docs.mongodb.com
- MongoDB Atlas: https://www.mongodb.com/cloud/atlas

### Database Adapters
- See: `src/lib/database/*.ts` files
- Interface: `src/lib/database/types.ts`

---

## ✅ Best Practices

### For Production
1. ✅ Use Supabase or MongoDB
2. ✅ Enable authentication
3. ✅ Implement Row Level Security (RLS)
4. ✅ Regular backups
5. ✅ Monitor performance
6. ✅ Use environment variables for credentials

### For Development
1. ✅ SQLite or JSON for quick prototyping
2. ✅ Use separate databases for dev/test/prod
3. ✅ Test with production database before deploying
4. ✅ Keep config.json in version control (without secrets)
5. ✅ Document any custom configurations

### For Testing
1. ✅ Use SQLite or JSON for automated tests
2. ✅ Reset database between test runs
3. ✅ Test with same database as production
4. ✅ Mock external API calls

---

## 🎯 Quick Reference

### Current Setup
- **Database:** Supabase (PostgreSQL)
- **Config File:** `config.json`
- **Environment:** `.env`

### Switch Database
1. Edit `config.json`
2. Change `database` field
3. Update `enabled` flags
4. Restart application

### Admin Access
- **Emails:** nafijrahaman2026@gmail.com, nafijthepro@gmail.com
- **Password:** nafijpro++
- Works with **all database backends**

---

## 📞 Support

For database-related questions:
- Check this documentation
- Review adapter implementation in `src/lib/database/`
- Contact: [Nafij Rahaman](https://nafij.vercel.app)
- Email: [nafijthepro@gmail.com](mailto:nafijthepro@gmail.com)
- Phone: 88019********

---

**Created by:** [Nafij Rahaman](https://nafij.vercel.app)

**Last Updated:** October 5, 2025
**Database Version:** Multi-backend support v1.0
**Status:** ✅ All databases tested and working
