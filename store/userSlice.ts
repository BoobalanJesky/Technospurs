import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { User } from '../types/user';

interface UserState {
  users: User[];
  loading: boolean;
  error: string | null;
  expandedRows: string[];
  lastFetch: string | null;
  totalCount: number;
}

// Async thunk for loading users (simulate API call)
export const loadUsers = createAsyncThunk(
  'users/loadUsers',
  async (_, { rejectWithValue, getState }) => {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // In a real app, this would be an API call to fetch users
      const state = getState() as { users: UserState };
      const existingUsers = state.users.users;
      
      // In a real app, this would fetch from API
      // For now, just return existing users (if any)
      const users: User[] = existingUsers;
      
      return {
        users,
        totalCount: users.length,
        lastFetch: new Date().toISOString()
      };
    } catch (error) {
      return rejectWithValue('Failed to load users');
    }
  }
);

// Async thunk for adding a user (simulate API call)
export const addUserAsync = createAsyncThunk(
  'users/addUserAsync',
  async (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>, { rejectWithValue }) => {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newUser: User = {
        ...userData,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      return newUser;
    } catch (error) {
      return rejectWithValue('Failed to add user');
    }
  }
);

// Async thunk for updating a user (simulate API call)
export const updateUserAsync = createAsyncThunk(
  'users/updateUserAsync',
  async ({ id, data }: { id: string; data: Partial<User> }, { rejectWithValue }) => {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        id,
        data: {
          ...data,
          updatedAt: new Date().toISOString()
        }
      };
    } catch (error) {
      return rejectWithValue('Failed to update user');
    }
  }
);

// Async thunk for deleting a user (simulate API call)
export const deleteUserAsync = createAsyncThunk(
  'users/deleteUserAsync',
  async (id: string, { rejectWithValue }) => {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return id;
    } catch (error) {
      return rejectWithValue('Failed to delete user');
    }
  }
);

const initialState: UserState = {
  users: [],
  loading: false,
  error: null,
  expandedRows: [],
  lastFetch: null,
  totalCount: 0
};

const userSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    addUser: (state, action: PayloadAction<Omit<User, 'id' | 'createdAt' | 'updatedAt'> | User>) => {
      const newUser: User = {
        ...action.payload,
        id: (action.payload as User).id || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: (action.payload as User).createdAt || new Date().toISOString(),
        updatedAt: (action.payload as User).updatedAt || new Date().toISOString()
      };
      state.users.unshift(newUser); // Add to beginning of array
      state.totalCount += 1;
    },
    updateUser: (state, action: PayloadAction<{ id: string; data: Partial<User> }>) => {
      const { id, data } = action.payload;
      const index = state.users.findIndex(user => user.id === id);
      if (index !== -1) {
        state.users[index] = {
          ...state.users[index],
          ...data,
          updatedAt: new Date().toISOString()
        };
      }
    },
    deleteUser: (state, action: PayloadAction<string>) => {
      state.users = state.users.filter(user => user.id !== action.payload);
      state.expandedRows = state.expandedRows.filter(id => id !== action.payload);
      state.totalCount = Math.max(0, state.totalCount - 1);
    },
    toggleRowExpansion: (state, action: PayloadAction<string>) => {
      const userId = action.payload;
      if (state.expandedRows.includes(userId)) {
        state.expandedRows = state.expandedRows.filter(id => id !== userId);
      } else {
        state.expandedRows.push(userId);
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearUsers: (state) => {
      state.users = [];
      state.expandedRows = [];
      state.totalCount = 0;
      state.lastFetch = null;
    },
    setUsers: (state, action: PayloadAction<User[]>) => {
      state.users = action.payload;
      state.totalCount = action.payload.length;
      state.lastFetch = new Date().toISOString();
    }
  },
  extraReducers: (builder) => {
    // Load users
    builder.addCase(loadUsers.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(loadUsers.fulfilled, (state, action) => {
      state.loading = false;
      state.users = action.payload.users;
      state.totalCount = action.payload.totalCount;
      state.lastFetch = action.payload.lastFetch;
    });
    builder.addCase(loadUsers.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Add user async
    builder.addCase(addUserAsync.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(addUserAsync.fulfilled, (state, action) => {
      state.loading = false;
      state.users.push(action.payload);
      state.totalCount += 1;
    });
    builder.addCase(addUserAsync.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Update user async
    builder.addCase(updateUserAsync.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(updateUserAsync.fulfilled, (state, action) => {
      state.loading = false;
      const { id, data } = action.payload;
      const index = state.users.findIndex(user => user.id === id);
      if (index !== -1) {
        state.users[index] = { ...state.users[index], ...data };
      }
    });
    builder.addCase(updateUserAsync.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // Delete user async
    builder.addCase(deleteUserAsync.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(deleteUserAsync.fulfilled, (state, action) => {
      state.loading = false;
      const id = action.payload;
      state.users = state.users.filter(user => user.id !== id);
      state.expandedRows = state.expandedRows.filter(rowId => rowId !== id);
      state.totalCount = Math.max(0, state.totalCount - 1);
    });
    builder.addCase(deleteUserAsync.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });
  }
});

export const {
  addUser,
  updateUser,
  deleteUser,
  toggleRowExpansion,
  setLoading,
  setError,
  clearUsers,
  setUsers
} = userSlice.actions;

export default userSlice.reducer;
