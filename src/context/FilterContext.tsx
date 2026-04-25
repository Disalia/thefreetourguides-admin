import { useState, useMemo, useEffect } from 'react';
import { defaultFilters } from '../constants/defaultFilters.constants';
import { loadFilters, saveFilters } from '../helpers/storage.helpers';
import { FilterContext } from './FilterContext.context';
import type { Filters } from './FilterContext.context';

// Create a provider component
export const FilterProvider = ({ children }: { children: React.ReactNode }) => {
  const [filters, setFilters] = useState<Filters | undefined>(undefined);

  useEffect(() => {
    const loadData = async () => {
      try {
        const actualFilters = loadFilters();

        // Ensure filters are initialized
        const newFilters: Filters = { ...actualFilters };

        for (const key in defaultFilters)
          if (!newFilters[key])
            newFilters[key] = {};

        setFilters(newFilters);
      } catch (err: unknown) {
        console.log((err as Error).message);
      }
    };
    
    loadData();
  }, []);

  useEffect(() => {
    if (filters !== undefined) saveFilters(filters);
  }, [filters]);

  const contextValue = useMemo(() => ({ filters, setFilters }), [filters]);

  return (
    <FilterContext.Provider value={contextValue}>
      {children}
    </FilterContext.Provider>
  );
};