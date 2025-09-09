import { useDispatch, useSelector } from 'react-redux';
import type { TypedUseSelectorHook } from 'react-redux';
import type { RootState, AppDispatch } from './store';

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

// Custom hooks for common operations
export const useUsers = () => {
  return useAppSelector((state) => state.users);
};

export const useFilters = () => {
  return useAppSelector((state) => state.filters);
};

export const useUserStats = () => {
  const { users, totalCount, loading } = useAppSelector((state) => state.users);
  
  return {
    totalUsers: totalCount,
    activeUsers: users.filter(user => user.status === 'ACTIVE').length,
    inactiveUsers: users.filter(user => user.status === 'INACTIVE').length,
    loading,
    hasUsers: users.length > 0,
  };
};

export const useFilteredUsers = () => {
  const { users } = useAppSelector((state) => state.users);
  const { appliedFilters } = useAppSelector((state) => state.filters);
  
  // Apply filters to users
  const filteredUsers = users.filter(user => {
    if (appliedFilters.name && !`${user.firstName} ${user.lastName}`.toLowerCase().includes(appliedFilters.name.toLowerCase())) {
      return false;
    }
    if (appliedFilters.email && !user.email.toLowerCase().includes(appliedFilters.email.toLowerCase())) {
      return false;
    }
    if (appliedFilters.url && !user.linkedinUrl.toLowerCase().includes(appliedFilters.url.toLowerCase())) {
      return false;
    }
    if (appliedFilters.address && !user.address.address.toLowerCase().includes(appliedFilters.address.toLowerCase())) {
      return false;
    }
    if (appliedFilters.gender && user.gender !== appliedFilters.gender) {
      return false;
    }
    if (appliedFilters.status && user.status !== appliedFilters.status) {
      return false;
    }
    // Add state and city filtering if needed based on your state/city data structure
    return true;
  });
  
  return filteredUsers;
};
