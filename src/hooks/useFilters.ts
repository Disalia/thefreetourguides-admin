import { useContext } from 'react';
import { FilterContext } from '../context/FilterContext.context';

// Create a custom hook to use the filter context
export const useFilters = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};