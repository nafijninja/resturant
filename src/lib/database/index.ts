import type { DatabaseAdapter } from './types';
import { SupabaseAdapter } from './supabase-adapter';

let dbInstance: DatabaseAdapter | null = null;

export async function initializeDatabase(): Promise<DatabaseAdapter> {
  if (dbInstance) {
    return dbInstance;
  }

  let config: any;
  try {
    const response = await fetch('/config.json');
    config = await response.json();
  } catch (error) {
    console.warn('Failed to load config.json, using default Supabase');
    config = { database: 'supabase' };
  }

  const dbType = config.database || 'supabase';

  switch (dbType) {
    case 'sqlite': {
      console.warn('SQLite is only available in Node.js environments. Falling back to Supabase.');
      dbInstance = new SupabaseAdapter();
      break;
    }

    case 'mongodb': {
      console.warn('MongoDB is only available in Node.js environments. Falling back to Supabase.');
      dbInstance = new SupabaseAdapter();
      break;
    }

    case 'json': {
      console.warn('JSON file storage is only available in Node.js environments. Falling back to Supabase.');
      dbInstance = new SupabaseAdapter();
      break;
    }

    case 'supabase':
    default: {
      dbInstance = new SupabaseAdapter();
      break;
    }
  }

  await dbInstance.initialize();
  return dbInstance;
}

export function getDatabase(): DatabaseAdapter {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return dbInstance;
}

export * from './types';
