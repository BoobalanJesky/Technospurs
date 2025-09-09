import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER, purgeStoredState } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import userReducer from './userSlice';
import filterReducer from './filterSlice';
import paginationReducer from './paginationSlice';

// Root reducer
const rootReducer = combineReducers({
  users: userReducer,
  filters: filterReducer,
  pagination: paginationReducer,
});

// Persist config
const persistConfig = {
  key: 'root',
  version: 1,
  storage,
  // Only persist certain parts of the state
  whitelist: ['users', 'filters', 'pagination'], // pagination will be persisted for page refresh
  // You can blacklist certain nested state if needed
  // blacklist: ['users.loading', 'users.error']
};

// Enhanced persist config for selective persistence
const usersPersistConfig = {
  key: 'users',
  storage,
  // Persist everything except loading and error states
  blacklist: ['loading', 'error']
};

const filtersPersistConfig = {
  key: 'filters',
  storage,
  // Persist all filter state including appliedFilters for search persistence
  whitelist: ['filters', 'appliedFilters', 'showFilters']
};

const paginationPersistConfig = {
  key: 'pagination',
  storage,
  // Persist all pagination state to maintain page and rows per page settings
  whitelist: ['currentPage', 'rowsPerPage', 'totalItems', 'totalPages', 'startIndex', 'endIndex']
};

// Create persisted reducers
const persistedUsersReducer = persistReducer(usersPersistConfig, userReducer);
const persistedFiltersReducer = persistReducer(filtersPersistConfig, filterReducer);
const persistedPaginationReducer = persistReducer(paginationPersistConfig, paginationReducer);

// Combine persisted reducers
const enhancedRootReducer = combineReducers({
  users: persistedUsersReducer,
  filters: persistedFiltersReducer,
  pagination: persistedPaginationReducer,
});

// Configure store with middleware that ignores persist actions
export const store = configureStore({
  reducer: enhancedRootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
  // Enable Redux DevTools in development
  devTools: process.env.NODE_ENV !== 'production',
});

// Create persistor
export const persistor = persistStore(store);

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Helper function to get persisted state (useful for SSR)
export const getPersistorState = () => {
  if (typeof window !== 'undefined') {
    try {
      const persistedState = window.localStorage.getItem('persist:root');
      return persistedState ? JSON.parse(persistedState) : null;
    } catch (error) {
      console.warn('Failed to get persisted state:', error);
      return null;
    }
  }
  return null;
};

// Helper function to clear persisted state (for logout, reset, etc.)
// Helper function to clear all persisted state
export const clearPersistedState = () => {
  purgeStoredState(usersPersistConfig);
  purgeStoredState(filtersPersistConfig);
  purgeStoredState(paginationPersistConfig);
};

export default store;
