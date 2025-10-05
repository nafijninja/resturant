import { createContext, useContext, ReactNode } from 'react';
import type { DatabaseAdapter } from './types';
import { getDatabase } from './index';

const DatabaseContext = createContext<DatabaseAdapter | null>(null);

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const db = getDatabase();

  return (
    <DatabaseContext.Provider value={db}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase(): DatabaseAdapter {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
}
