import React from 'react';

// Create a context to provide search params to child components
export const QueryParamsContext = React.createContext<URLSearchParams | null>(null);