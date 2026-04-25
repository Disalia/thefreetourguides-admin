import { useState, useEffect, useMemo } from 'react';
import { verifyToken } from '../providers/auth.providers';
import type { VerifyTokenResponse, User as ApiUser } from '../types/api.types';
import { UserContext } from './UserContext.context';

// Define the user context type
interface User {
  logged: boolean;
  user?: ApiUser;
  userId?: number;
  roleId?: number;
  provId?: number;
}

// Create a provider component
export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User>({
    logged: false
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const info: VerifyTokenResponse = await verifyToken();
        setUser({
          logged: true,
          user: info.user,
          userId: info.user?.UserID,
          roleId: info.roleId,
          provId: info.provId
        });
      } catch (err: unknown) {
        // If we get a 401 error, remove the token from localStorage
        if (err && typeof err === 'object' && 'response' in err) {
          const error = err as { response?: { status?: number } };
          if (error.response?.status === 401) {
            localStorage.removeItem("accessToken");
          }
        }
        console.log((err as Error).message);
      }
      setLoading(false);
    };
    
    loadData();
  }, []);

  const contextValue = useMemo(() => ({ user, setUser, loading }), [user, loading]);

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
};