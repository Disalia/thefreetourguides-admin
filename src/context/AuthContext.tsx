// Placeholder for AuthContext
// This will be implemented as part of the Context and Global State Migration task
import React from 'react';
import { AuthContext } from './AuthContext.context';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const login = () => {
    // Implementation will be added later
  };

  const logout = () => {
    // Implementation will be added later
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: false, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};