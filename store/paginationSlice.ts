import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit';

// Pagination configuration
export const ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100] as const;
export const DEFAULT_ROWS_PER_PAGE = 10;

export interface PaginationState {
  currentPage: number;
  rowsPerPage: typeof ROWS_PER_PAGE_OPTIONS[number];
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
}

const initialState: PaginationState = {
  currentPage: 1,
  rowsPerPage: DEFAULT_ROWS_PER_PAGE,
  totalItems: 0,
  totalPages: 0,
  startIndex: 0,
  endIndex: 0,
};

// Helper function to calculate pagination values
const calculatePaginationValues = (
  currentPage: number,
  rowsPerPage: number,
  totalItems: number
) => {
  const totalPages = Math.ceil(totalItems / rowsPerPage) || 1;
  
  // Ensure current page is within bounds
  const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  
  const startIndex = (validCurrentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage - 1, totalItems - 1);
  
  return {
    currentPage: validCurrentPage,
    totalPages,
    startIndex,
    endIndex: endIndex >= 0 ? endIndex : 0,
  };
};

const paginationSlice = createSlice({
  name: 'pagination',
  initialState,
  reducers: {
    setCurrentPage: (state, action: PayloadAction<number>) => {
      const newPage = Math.max(1, action.payload);
      const calculatedValues = calculatePaginationValues(
        newPage,
        state.rowsPerPage,
        state.totalItems
      );
      
      Object.assign(state, calculatedValues);
    },
    
    setRowsPerPage: (state, action: PayloadAction<typeof ROWS_PER_PAGE_OPTIONS[number]>) => {
      state.rowsPerPage = action.payload;
      
      // Recalculate pagination with new rows per page
      const calculatedValues = calculatePaginationValues(
        1, // Reset to first page when changing rows per page
        action.payload,
        state.totalItems
      );
      
      Object.assign(state, calculatedValues);
    },
    
    setTotalItems: (state, action: PayloadAction<number>) => {
      state.totalItems = action.payload;
      
      const calculatedValues = calculatePaginationValues(
        state.currentPage,
        state.rowsPerPage,
        action.payload
      );
      
      Object.assign(state, calculatedValues);
    },
    
    nextPage: (state) => {
      if (state.currentPage < state.totalPages) {
        const calculatedValues = calculatePaginationValues(
          state.currentPage + 1,
          state.rowsPerPage,
          state.totalItems
        );
        
        Object.assign(state, calculatedValues);
      }
    },
    
    previousPage: (state) => {
      if (state.currentPage > 1) {
        const calculatedValues = calculatePaginationValues(
          state.currentPage - 1,
          state.rowsPerPage,
          state.totalItems
        );
        
        Object.assign(state, calculatedValues);
      }
    },
    
    goToFirstPage: (state) => {
      const calculatedValues = calculatePaginationValues(
        1,
        state.rowsPerPage,
        state.totalItems
      );
      
      Object.assign(state, calculatedValues);
    },
    
    goToLastPage: (state) => {
      const calculatedValues = calculatePaginationValues(
        state.totalPages,
        state.rowsPerPage,
        state.totalItems
      );
      
      Object.assign(state, calculatedValues);
    },
    
    resetPagination: (state) => {
      const calculatedValues = calculatePaginationValues(
        1,
        state.rowsPerPage,
        state.totalItems
      );
      
      Object.assign(state, calculatedValues);
    },
    
    // Initialize pagination with all values at once
    initializePagination: (
      state,
      action: PayloadAction<{
        currentPage?: number;
        rowsPerPage?: typeof ROWS_PER_PAGE_OPTIONS[number];
        totalItems: number;
      }>
    ) => {
      const { currentPage = 1, rowsPerPage = DEFAULT_ROWS_PER_PAGE, totalItems } = action.payload;
      
      state.rowsPerPage = rowsPerPage;
      state.totalItems = totalItems;
      
      const calculatedValues = calculatePaginationValues(
        currentPage,
        rowsPerPage,
        totalItems
      );
      
      Object.assign(state, calculatedValues);
    },
  },
});

export const {
  setCurrentPage,
  setRowsPerPage,
  setTotalItems,
  nextPage,
  previousPage,
  goToFirstPage,
  goToLastPage,
  resetPagination,
  initializePagination,
} = paginationSlice.actions;

export default paginationSlice.reducer;

// Base selectors
const selectPagination = (state: { pagination: PaginationState }) => state.pagination;

// Memoized selectors
export const selectPaginationInfo = createSelector(
  [selectPagination],
  (pagination) => ({
    currentPage: pagination.currentPage,
    totalPages: pagination.totalPages,
    rowsPerPage: pagination.rowsPerPage,
    totalItems: pagination.totalItems,
    startIndex: pagination.startIndex,
    endIndex: pagination.endIndex,
    hasNextPage: pagination.currentPage < pagination.totalPages,
    hasPreviousPage: pagination.currentPage > 1,
    displayedItemsRange: {
      start: pagination.totalItems > 0 ? pagination.startIndex + 1 : 0,
      end: Math.min(pagination.startIndex + pagination.rowsPerPage, pagination.totalItems),
      total: pagination.totalItems,
    },
  })
);

// Helper function to get paginated data
export const getPaginatedData = <T>(data: T[], paginationState: PaginationState): T[] => {
  const { startIndex, rowsPerPage } = paginationState;
  return data.slice(startIndex, startIndex + rowsPerPage);
};
