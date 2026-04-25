import { useSearchParams } from 'react-router-dom';
import { useCallback, useMemo } from 'react';

// Define parameter types
type ParamType = 'string' | 'number' | 'boolean';

// Helper function to parse parameter values based on type
const parseParam = (value: string | null, type: ParamType) => {
  if (value === null) return null;
  
  switch (type) {
    case 'number':
      {
        const num = Number(value);
        return isNaN(num) ? null : num;
      }
    case 'boolean':
      return value === 'true';
    default:
      return value;
  }
};

// Helper function to stringify parameter values
const stringifyParam = (value: unknown, type: ParamType) => {
  if (value === null || value === undefined) return null;
  
  switch (type) {
    case 'boolean':
      return String(value);
    case 'number':
      {
        const num = Number(value);
        return isNaN(num) ? null : String(num);
      }
    default:
      return String(value);
  }
};

interface UseQueryParamsOptions {
  [key: string]: ParamType;
}

const useQueryParams = (paramTypes: UseQueryParamsOptions) => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Get parameter values
  const queryParams = useMemo(() => {
    const params: { [key: string]: unknown } = {};
    
    for (const [key, type] of Object.entries(paramTypes)) {
      const value = searchParams.get(key);
      params[key] = parseParam(value, type);
    }
    
    return params;
  }, [searchParams, paramTypes]);

  // Set parameter values
  const setQueryParams = useCallback((newParams: { [key: string]: unknown }) => {
    const updatedParams = new URLSearchParams(searchParams);
    
    for (const [key, value] of Object.entries(newParams)) {
      const type = paramTypes[key];
      if (type) {
        const stringValue = stringifyParam(value, type);
        if (stringValue === null) {
          updatedParams.delete(key);
        } else {
          updatedParams.set(key, stringValue);
        }
      }
    }
    
    setSearchParams(updatedParams);
  }, [searchParams, setSearchParams, paramTypes]);

  return [queryParams, setQueryParams] as const;
};

export default useQueryParams;