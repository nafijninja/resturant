# Database Configuration Guide

This application features a flexible database abstraction layer with a unified interface for multiple database backends.

## Current Implementation

The application currently uses **Supabase** (PostgreSQL) as the database backend, which is ideal for React frontend applications.

## Configuration File

The `config.json` file in the project root controls database settings:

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
  },
  "app": {
    "name": "Restaurant E-Commerce",
    "port": 5173,
    "enableAuth": true,
    "enableReservations": true,
    "enableOrders": true
  }
}
```

## Using Supabase (Recommended)

Supabase is configured by default and works seamlessly with this React application.

**Environment Variables** (in `.env`):
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Advantages:**
- Cloud-hosted PostgreSQL database
- Built-in authentication
- Real-time subscriptions
- RESTful API
- Row Level Security
- No server-side setup required

## Alternative Database Options

The application includes adapter implementations for SQLite, MongoDB, and JSON file storage. These are designed for backend/Node.js environments and are **not compatible with browser-based React applications**.

### For Backend Use

If you want to use these adapters, you would need to:

1. Create a separate Node.js/Express backend server
2. Move the database adapters to the backend
3. Create REST API endpoints
4. Update the frontend to call these endpoints

### Adapter Files

The following adapter files are included for reference:

- `src/lib/database/sqlite-adapter.ts` - SQLite implementation
- `src/lib/database/mongodb-adapter.ts` - MongoDB implementation
- `src/lib/database/json-adapter.ts` - JSON file storage implementation

These can serve as templates if you decide to build a Node.js backend.

## Database Schema

All database adapters implement the same schema:

### Tables/Collections

- **categories** - Menu categories
- **products** - Restaurant menu items
- **users** - User accounts
- **cart_items** - Shopping cart items
- **orders** - Customer orders
- **order_items** - Order line items
- **reservations** - Table reservations

### TypeScript Interfaces

Complete type definitions are available in `src/lib/database/types.ts`.

## Using the Database in Code

The database is accessed through React context:

```typescript
import { useDatabase } from './lib/database/context';

function MyComponent() {
  const db = useDatabase();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    db.getProducts().then(setProducts);
  }, [db]);

  return (
    <div>
      {products.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  );
}
```

## Database Abstraction Benefits

1. **Unified Interface** - All database operations use the same API
2. **Type Safety** - Full TypeScript support with interfaces
3. **Flexibility** - Easy to switch databases or add new adapters
4. **Testability** - Mock the database interface for testing
5. **Maintainability** - Changes to data layer don't affect components

## Architecture

```
┌─────────────────────┐
│  React Components   │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│  Database Context   │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│ Database Adapter    │
│    Interface        │
└──────────┬──────────┘
           │
┌──────────▼──────────┐
│  Supabase Client    │
└─────────────────────┘
```

## Future Enhancements

To use alternative databases in production:

1. Build a Node.js REST API server
2. Deploy database adapters server-side
3. Connect frontend to API endpoints
4. Add proper authentication and authorization
5. Implement caching and optimization

This architecture makes such migration straightforward when needed.
