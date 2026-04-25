import { createContext, useContext } from 'react';

// Define the filter context type
export interface Filters {
  [key: string]: unknown;
}

export interface FilterContextType {
  filters: Filters | undefined;
  setFilters: React.Dispatch<React.SetStateAction<Filters | undefined>>;
}

// Create the filter context
export const FilterContext = createContext<FilterContextType | undefined>(undefined);

// Custom hook for using the filter context
export const useFilters = () => {
  const context = useContext(FilterContext);
  if (context === undefined) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context as FilterContextType;
};
