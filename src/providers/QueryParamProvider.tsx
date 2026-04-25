import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { QueryParamsContext } from '../contexts/QueryParamsContext';

interface QueryParamProviderProps {
  children: React.ReactNode;
}

const QueryParamProvider: React.FC<QueryParamProviderProps> = ({ children }) => {
  const [searchParams] = useSearchParams();
  
  return (
    <QueryParamsContext.Provider value={searchParams}>
      {children}
    </QueryParamsContext.Provider>
  );
};

export default QueryParamProvider;