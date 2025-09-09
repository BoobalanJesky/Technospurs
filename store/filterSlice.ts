import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface FilterState {
  name: string;
  email: string;
  url: string;
  address: string;
  state: string;
  city: string;
  gender: string;
  status: string;
}

interface FilterSliceState {
  filters: FilterState;
  appliedFilters: FilterState;
  showFilters: boolean;
}

const initialFilterState: FilterState = {
  name: '',
  email: '',
  url: '',
  address: '',
  state: '',
  city: '',
  gender: '',
  status: ''
};

const initialState: FilterSliceState = {
  filters: initialFilterState,
  appliedFilters: initialFilterState,
  showFilters: false
};

const filterSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    updateFilter: (state, action: PayloadAction<{ key: keyof FilterState; value: string }>) => {
      const { key, value } = action.payload;
      state.filters[key] = value;
    },
    updateFilters: (state, action: PayloadAction<Partial<FilterState>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    applyFilters: (state) => {
      state.appliedFilters = { ...state.filters };
    },
    clearFilters: (state) => {
      state.filters = initialFilterState;
      state.appliedFilters = initialFilterState;
    },
    resetFilters: (state) => {
      state.filters = { ...state.appliedFilters };
    },
    toggleFilters: (state) => {
      state.showFilters = !state.showFilters;
    },
    setShowFilters: (state, action: PayloadAction<boolean>) => {
      state.showFilters = action.payload;
    },
    // Restore filters from persisted state (useful for hydration)
    restoreFilters: (state, action: PayloadAction<Partial<FilterSliceState>>) => {
      return { ...state, ...action.payload };
    }
  }
});

export const {
  updateFilter,
  updateFilters,
  applyFilters,
  clearFilters,
  resetFilters,
  toggleFilters,
  setShowFilters,
  restoreFilters
} = filterSlice.actions;

export default filterSlice.reducer;
