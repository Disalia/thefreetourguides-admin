import { createContext } from 'react';
import type { User as ApiUser } from '../types/api.types';

// Define the user context type
export interface User {
  logged: boolean;
  user?: ApiUser;
  userId?: number;
  roleId?: number;
  provId?: number;
}

export interface UserContextType {
  user: User;
  setUser: React.Dispatch<React.SetStateAction<User>>;
  loading: boolean;
}

// Create the user context
export const UserContext = createContext<UserContextType | undefined>(undefined);