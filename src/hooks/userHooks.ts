import { useContext } from 'react';
import { UserContext } from '../context/UserContext.context';

// Custom hooks for using the user context
export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const useHasRole = (roleIds: number[]) => {
  const { user } = useUser();
  return user.roleId && roleIds.includes(user.roleId);
};

export const useIsLoggedIn = () => {
  const { user } = useUser();
  return user.logged;
};
