import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector, useFilteredUsers } from '../store/hooks';
import { deleteUserAsync, loadUsers, addUserAsync, updateUserAsync, setUsers } from '../store/userSlice';
import { 
  updateFilter, 
  applyFilters, 
  clearFilters, 
  resetFilters, 
  toggleFilters,
  type FilterState 
} from '../store/filterSlice';
import { 
  setCurrentPage, 
  setRowsPerPage, 
  setTotalItems,
  selectPaginationInfo, 
  getPaginatedData 
} from '../store/paginationSlice';
import { User } from '../types/user';
import { masterData } from '../data/masterData';
import { appConfig } from '../config/appConfig';
import Button from './ui/Button';
import IconButton from './ui/IconButton';
import SearchableDropdown from './ui/SearchableDropdown';
import Avatar from './ui/Avatar';
import RightDrawer from './ui/RightDrawer';
import UserDrawerForm, { UserDrawerFormRef } from './UserDrawerForm';
import UserPreviewModal from './UserPreviewModal';
import DeleteConfirmation from './DeleteConfirmation';

// Material-UI Icons
import FilterListIcon from '@mui/icons-material/FilterList';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import RefreshIcon from '@mui/icons-material/Refresh';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

const UserTable = () => {
  const dispatch = useAppDispatch();
  const userFormRef = useRef<UserDrawerFormRef>(null);
  
  // Redux state
  const { users, loading, error, expandedRows, totalCount, lastFetch } = useAppSelector((state) => state.users);
  const { filters, appliedFilters, showFilters } = useAppSelector((state) => state.filters);
  const paginationInfo = useAppSelector(selectPaginationInfo);
  const filteredUsers = useFilteredUsers();
  
  // Get paginated data
  const paginatedUsers = getPaginatedData(filteredUsers, useAppSelector((state) => state.pagination));
  
  // Local component state
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser]: any = useState(null);
  const [previewUser, setPreviewUser] = useState<User | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState({
    isOpen: false,
    userId: '',
    userName: ''
  });
  const [isDeleting, setIsDeleting] = useState(false);
  const [isComponentMounted, setIsComponentMounted] = useState(false);
  const [columnWidths, setColumnWidths] = useState({
    sno: 80,
    name: 200,
    email: 240,
    linkedin: 280,
    address: 260,
    state: 120,
    city: 120,
    gender: 100,
    status: 120,
    action: 140
  });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeColumn, setResizeColumn] = useState('');
  const [startX, setStartX] = useState(0);
  const [startWidth, setStartWidth] = useState(0);

  // Function to ensure table layout consistency
  const ensureTableLayout = React.useCallback(() => {
    // Small delay to ensure DOM is updated
    setTimeout(() => {
      const tableElement = document.querySelector('.table-container table') as HTMLTableElement;
      const containerElement = document.querySelector('.table-container') as HTMLElement;
      
      if (tableElement && containerElement) {
        if (filteredUsers.length === 0) {
          // When there's no data, ensure the table still maintains column structure
          tableElement.style.tableLayout = 'fixed';
          tableElement.style.width = '100%';
          tableElement.style.minWidth = '1400px';
        } else {
          // When there's data, ensure proper sizing for scrolling
          tableElement.style.tableLayout = 'fixed';
          tableElement.style.width = '1400px';
          tableElement.style.minWidth = '1400px';
        }
        
        // Force reflow to ensure styles are applied
        containerElement.offsetHeight;
      }
    }, 10);
  }, [filteredUsers.length]);

  // Load users on component mount if not already loaded or if data is stale
  useEffect(() => {
    const shouldLoadUsers = !users.length || 
      !lastFetch || 
      (Date.now() - new Date(lastFetch).getTime()) > 5 * 60 * 1000; // 5 minutes cache
    
    if (shouldLoadUsers) {
      dispatch(loadUsers());
    }
  }, [dispatch, users.length, lastFetch]);

  // Initialize pagination total items when users data loads
  useEffect(() => {
    if (users.length > 0) {
      dispatch(setTotalItems(filteredUsers.length));
    }
  }, [dispatch, users.length, filteredUsers.length]);

  // Ensure table layout consistency when data changes
  useEffect(() => {
    ensureTableLayout();
  }, [ensureTableLayout]);

  // Ensure component is mounted before showing any modals/drawers
  useEffect(() => {
    // Add a small delay to ensure everything is properly initialized
    const timer = setTimeout(() => {
      setIsComponentMounted(true);
    }, 100);
    
    return () => clearTimeout(timer);
  }, []);

  // Filter handling functions
  const handleFilterChange = (key: keyof FilterState, value: string) => {
    dispatch(updateFilter({ key, value }));
  };

  const handleApplyFilters = () => {
    dispatch(applyFilters());
  };

  const handleClearFilters = () => {
    dispatch(clearFilters());
  };

  const handleResetFilters = () => {
    dispatch(resetFilters());
  };

  const toggleFilterPanel = () => {
    dispatch(toggleFilters());
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newRowsPerPage = Number(event.target.value) as 10 | 25 | 50 | 100;
    dispatch(setRowsPerPage(newRowsPerPage));
    dispatch(setCurrentPage(1));
    toast.success(`Showing ${newRowsPerPage} rows per page`, {
      position: "top-right",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: false,
      draggable: true,
    });
  };

  const handlePreviousPage = () => {
    if (paginationInfo.currentPage > 1) {
      dispatch(setCurrentPage(paginationInfo.currentPage - 1));
    }
  };

  const handleNextPage = () => {
    if (paginationInfo.currentPage < paginationInfo.totalPages) {
      dispatch(setCurrentPage(paginationInfo.currentPage + 1));
    }
  };

  // Async action handlers
  const handleDeleteUser = async (userId: string) => {
    try {
      setIsDeleting(true);
      await dispatch(deleteUserAsync(userId)).unwrap();
      setDeleteConfirmation({ isOpen: false, userId: '', userName: '' });
    } catch (error) {
      console.error('Failed to delete user:', error);
      // Handle error (show toast, etc.)
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRefreshData = () => {
    dispatch(loadUsers());
  };

  const handleMouseDown = (e: React.MouseEvent, column: string) => {
    setIsResizing(true);
    setResizeColumn(column);
    setStartX(e.clientX);
    setStartWidth(columnWidths[column as keyof typeof columnWidths]);
    e.preventDefault();
    e.stopPropagation();
  };

  const handleMouseMove = React.useCallback((e: MouseEvent) => {
    if (!isResizing || !resizeColumn) return;
    
    const diff = e.clientX - startX;
    // Set different minimum widths for different columns
    const minWidths = {
      sno: 50,
      name: 150, // Increased minimum for name column to accommodate avatar + text
      email: 120,
      linkedin: 150,
      address: 150,
      state: 80,
      city: 80,
      gender: 80,
      status: 100,
      action: 100
    };
    
    const maxWidths = {
      sno: 120,
      name: 350,
      email: 300,
      linkedin: 400,
      address: 350,
      state: 150,
      city: 150,
      gender: 120,
      status: 150,
      action: 200
    };
    
    const minWidth = minWidths[resizeColumn as keyof typeof minWidths] || 50;
    const maxWidth = maxWidths[resizeColumn as keyof typeof maxWidths] || 500;
    const newWidth = Math.max(minWidth, Math.min(maxWidth, startWidth + diff));
    
    setColumnWidths(prev => ({
      ...prev,
      [resizeColumn]: newWidth
    }));
  }, [isResizing, resizeColumn, startX, startWidth]);

  const handleMouseUp = React.useCallback(() => {
    setIsResizing(false);
    setResizeColumn('');
  }, []);

  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      document.body.classList.add('resizing');
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        document.body.classList.remove('resizing');
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  const getStateName = (stateId: number) => {
    const state = masterData.states.find(s => s.id === stateId);
    return state ? state.name : 'Unknown';
  };

  const getCityName = (stateId: number, cityId: number) => {
    const state = masterData.states.find(s => s.id === stateId);
    if (state) {
      const city = state.cities.find(c => c.id === cityId);
      return city ? city.name : 'Unknown';
    }
    return 'Unknown';
  };

  const handleAddUser = () => {
    // Clear filters and close filter panel when adding a new user
    if (hasActiveFilters) {
      dispatch(clearFilters());
      toast.info('🔍 Filters cleared to show all users for better context', {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
    
    // Close filter panel if it's open
    if (showFilters) {
      dispatch(toggleFilters());
    }
    
    setEditingUser(null);
    setShowForm(true);
  };

  const handleEditUser = (user: User) => {
    if (!appConfig.editable) return;
    setEditingUser(user);
    setShowForm(true);
  };

  const handleDeleteUserConfirm = (user: User) => {
    setDeleteConfirmation({
      isOpen: true,
      userId: user.id,
      userName: `${user.firstName} ${user.lastName}`
    });
  };

  const confirmDelete = async () => {
    if (!deleteConfirmation.userId) return;
    
    try {
      setIsDeleting(true);
      await dispatch(deleteUserAsync(deleteConfirmation.userId)).unwrap();
      setDeleteConfirmation({ isOpen: false, userId: '', userName: '' });
    } catch (error) {
      console.error('Failed to delete user:', error);
      // You could add a toast notification here
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmation({ isOpen: false, userId: '', userName: '' });
  };

  const handlePreviewUser = (user: User) => {
    setPreviewUser(user);
    setShowPreviewModal(true);
  };

  const handleClosePreview = () => {
    setShowPreviewModal(false);
    setPreviewUser(null);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingUser(null);
  };

  // Wrapper that will be passed to UserDrawerForm to handle step 1 save logic
  const handleFormClose = async () => {
    // Call the UserDrawerForm's custom handleClose method first
    if (userFormRef.current) {
      await userFormRef.current.handleClose();
    }
    
    // Then handle the actual form closing
    handleCloseForm();
  };

  // Get unique names for dropdown
  const uniqueNames = Array.from(new Set(users.map(user => `${user.firstName} ${user.lastName}`)));
  const nameOptions = uniqueNames.map(name => ({ value: name, label: name }));

  // Status dropdown data
  const statusOptions = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' }
  ];

  // Gender dropdown data
  const genderOptions = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' }
  ];

  // State dropdown data
  const stateOptions = masterData.states.map(state => ({
    value: state.id.toString(),
    label: state.name
  }));

  // City dropdown data
  const cityOptions = filters.state 
    ? (masterData.states.find(s => s.id.toString() === filters.state)?.cities || []).map(city => ({
        value: city.id.toString(),
        label: city.name
      }))
    : [];

  // Check if any filters are applied
  const hasActiveFilters = Object.values(appliedFilters).some(value => value !== '');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="user-management-header flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <IconButton
            icon={<FilterListIcon />}
            onClick={toggleFilterPanel}
            variant={hasActiveFilters ? 'primary' : 'ghost'}
            title={hasActiveFilters ? '🔍 Filters Active - Click to toggle' : 'Toggle Filters'}
            className={`${
              hasActiveFilters 
                ? 'filter-active filter-pulse shadow-lg transform' 
                : 'border border-gray-300 hover:border-gray-400'
            } transition-all duration-300 hover:scale-105 relative`}
          />
          <IconButton
            icon={<RefreshIcon />}
            onClick={handleRefreshData}
            variant="ghost"
            title="Refresh Data"
            disabled={loading}
            className="border border-gray-300"
          />
          {loading && (
            <span className="text-sm text-gray-500">Loading...</span>
          )}
        </div>
        <div className="header-buttons flex items-center space-x-3">
          <Button 
            variant="premium" 
            onClick={handleAddUser}
            icon={<AddIcon />}
            iconPosition="left"
          >
            Add User
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className={`filter-section bg-white rounded-lg border border-gray-200 transition-all duration-300 ease-in-out ${
        showFilters ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="p-4">
          <div className="filter-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <SearchableDropdown
              label="Name"
              value={filters.name}
              onChange={(value) => handleFilterChange('name', value.toString())}
              options={nameOptions}
              placeholder="Search or select name..."
              allowClear={false}
              id="filter-name"
            />
            
            <div>
              <label htmlFor="filter-email" className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                id="filter-email"
                type="text"
                placeholder="Search email..."
                value={filters.email}
                onChange={(e) => handleFilterChange('email', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label htmlFor="filter-url" className="block text-sm font-medium text-gray-700 mb-2">LinkedIn URL</label>
              <input
                id="filter-url"
                type="text"
                placeholder="Search URL..."
                value={filters.url}
                onChange={(e) => handleFilterChange('url', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label htmlFor="filter-address" className="block text-sm font-medium text-gray-700 mb-2">Address</label>
              <input
                id="filter-address"
                type="text"
                placeholder="Search address..."
                value={filters.address}
                onChange={(e) => handleFilterChange('address', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <SearchableDropdown
              label="State"
              value={filters.state}
              onChange={(value) => {
                handleFilterChange('state', value.toString());
                handleFilterChange('city', ''); // Reset city when state changes
              }}
              options={stateOptions}
              placeholder="Search or select state..."
              clearText="All States"
              id="filter-state"
            />
            
            <SearchableDropdown
              label="City"
              value={filters.city}
              onChange={(value) => handleFilterChange('city', value.toString())}
              options={cityOptions}
              placeholder="Search or select city..."
              disabled={!filters.state}
              clearText="All Cities"
              id="filter-city"
            />
            
            <SearchableDropdown
              label="Gender"
              value={filters.gender}
              onChange={(value) => handleFilterChange('gender', value.toString())}
              options={genderOptions}
              placeholder="Search or select gender..."
              clearText="All Genders"
              id="filter-gender"
            />
            
            <SearchableDropdown
              label="Status"
              value={filters.status}
              onChange={(value) => handleFilterChange('status', value.toString())}
              options={statusOptions}
              placeholder="Search or select status..."
              clearText="All Status"
              id="filter-status"
            />
          </div>
          
          <div className="filter-buttons flex justify-end space-x-3 mt-4">
            <Button
              onClick={handleApplyFilters}
              icon={<FilterAltIcon />}
              variant="premium"
            >
              Apply Filter
            </Button>
            <Button
              onClick={handleClearFilters}
              icon={<RefreshIcon />}
              variant="secondary"
            >
              Clear Filter
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className={`table-container overflow-x-auto ${filteredUsers.length > 0 ? 'has-data' : 'no-data'}`}>
          <table>
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider table-header-resizable border-r border-gray-200 relative"
                style={{ width: columnWidths.sno }}
              >
                S.NO
                <div 
                  className="table-resize-handle"
                  onMouseDown={(e) => handleMouseDown(e, 'sno')}
                  title="Resize column"
                />
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider table-header-resizable border-r border-gray-200 relative"
                style={{ width: columnWidths.name }}
              >
                NAME
                <div 
                  className="table-resize-handle"
                  onMouseDown={(e) => handleMouseDown(e, 'name')}
                  title="Resize column"
                />
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider table-header-resizable border-r border-gray-200 relative"
                style={{ width: columnWidths.email }}
              >
                EMAIL
                <div 
                  className="table-resize-handle"
                  onMouseDown={(e) => handleMouseDown(e, 'email')}
                  title="Resize column"
                />
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider table-header-resizable border-r border-gray-200"
                style={{ width: columnWidths.linkedin }}
              >
                LINKEDIN URL
                <div 
                  className="table-resize-handle"
                  onMouseDown={(e) => handleMouseDown(e, 'linkedin')}
                  title="Resize column"
                />
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider table-header-resizable border-r border-gray-200"
                style={{ width: columnWidths.address }}
              >
                ADDRESS
                <div 
                  className="table-resize-handle"
                  onMouseDown={(e) => handleMouseDown(e, 'address')}
                  title="Resize column"
                />
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider table-header-resizable border-r border-gray-200"
                style={{ width: columnWidths.state }}
              >
                STATE
                <div 
                  className="table-resize-handle"
                  onMouseDown={(e) => handleMouseDown(e, 'state')}
                  title="Resize column"
                />
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider table-header-resizable border-r border-gray-200"
                style={{ width: columnWidths.city }}
              >
                CITY
                <div 
                  className="table-resize-handle"
                  onMouseDown={(e) => handleMouseDown(e, 'city')}
                  title="Resize column"
                />
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider table-header-resizable border-r border-gray-200"
                style={{ width: columnWidths.gender }}
              >
                GENDER
                <div 
                  className="table-resize-handle"
                  onMouseDown={(e) => handleMouseDown(e, 'gender')}
                  title="Resize column"
                />
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider table-header-resizable border-r border-gray-200"
                style={{ width: columnWidths.status }}
              >
                STATUS
                <div 
                  className="table-resize-handle"
                  onMouseDown={(e) => handleMouseDown(e, 'status')}
                  title="Resize column"
                />
              </th>
              <th 
                className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider action-column"
                style={{ width: columnWidths.action }}
              >
                ACTION
                {/* No resize handle for action column to avoid interference with buttons */}
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center justify-center space-y-4">
                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
                      <svg 
                        className="w-12 h-12 text-gray-400" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          strokeWidth={2} 
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" 
                        />
                      </svg>
                    </div>
                    <div className="text-center">
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        {users.length === 0 ? 'No users yet' : 'No users match your filters'}
                      </h3>
                      <p className="text-gray-500 max-w-md">
                        {users.length === 0 
                          ? 'Get started by adding your first user to the system.' 
                          : 'Try adjusting your search criteria or clear filters to see more results.'}
                      </p>
                    </div>
                    {users.length === 0 && (
                      <Button 
                        variant="premium" 
                        onClick={handleAddUser}
                        icon={<AddIcon />}
                        iconPosition="left"
                        className="mt-4"
                      >
                        Add Your First User
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              paginatedUsers.map((user, index) => (
              <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150">
                <td className="px-6 py-4 text-sm border-r border-gray-100" style={{ width: columnWidths.sno }}>
                  {(paginationInfo.currentPage - 1) * paginationInfo.rowsPerPage + index + 1}
                </td>
                <td className="px-6 py-4 text-sm border-r border-gray-100" style={{ width: columnWidths.name }}>
                  <div className="flex items-center min-w-0">
                    <div className="flex-shrink-0 mr-3">
                      <Avatar 
                        firstName={user.firstName}
                        lastName={user.lastName}
                        image={user.image}
                        size="md"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-gray-900 truncate">
                        {user.firstName} {user.lastName}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-100 truncate" style={{ width: columnWidths.email }}>
                  <div className="truncate" title={user.email}>
                    {user.email}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm border-r border-gray-100" style={{ width: columnWidths.linkedin }}>
                  <a 
                    href={user.linkedinUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-blue-600 hover:underline truncate block"
                    title={user.linkedinUrl}
                  >
                    {user.linkedinUrl}
                  </a>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-100 truncate" style={{ width: columnWidths.address }}>
                  <div className="truncate" title={user.address?.address}>
                    {user.address?.address || 'N/A'}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-100 truncate" style={{ width: columnWidths.state }}>
                  <div className="truncate" title={getStateName(user.address?.state)}>
                    {getStateName(user.address?.state)}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 border-r border-gray-100 truncate" style={{ width: columnWidths.city }}>
                  <div className="truncate" title={getCityName(user.address?.state, user.address?.city)}>
                    {getCityName(user.address?.state, user.address?.city)}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-900 capitalize border-r border-gray-100" style={{ width: columnWidths.gender }}>
                  <div className="truncate">
                    {user.gender}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm border-r border-gray-100" style={{ width: columnWidths.status }}>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.status === 'ACTIVE' 
                      ? 'bg-green-500 text-white font-semibold shadow-sm' 
                      : 'bg-gradient-to-r from-yellow-400 via-orange-500 to-yellow-400 text-white font-semibold shadow-sm'
                  }`}>
                    {user.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm action-column" style={{ width: columnWidths.action }}>
                  <div className="action-buttons">
                    <IconButton
                      onClick={() => handlePreviewUser(user)}
                      icon={<VisibilityIcon />}
                      variant="ghost"
                      size="sm"
                      title="Preview"
                    />
                    {appConfig.editable && (
                      <IconButton
                        onClick={() => handleEditUser(user)}
                        icon={<EditIcon />}
                        variant="ghost"
                        size="sm"
                        title="Edit"
                      />
                    )}
                    <IconButton
                      onClick={() => handleDeleteUserConfirm(user)}
                      icon={<DeleteIcon />}
                      variant="ghost" 
                      size="sm"
                      title="Delete"
                    />
                  </div>
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
        </div>

        {/* Pagination */}
        {filteredUsers.length > 0 && (
          <div className="pagination-container px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white gap-4 sm:gap-0">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-700 whitespace-nowrap">Rows per page:</span>
              <select 
                className="border border-gray-300 rounded px-3 py-1 text-sm bg-white focus:border-blue-500 focus:outline-none cursor-pointer min-w-[70px]"
                value={paginationInfo.rowsPerPage}
                onChange={handleRowsPerPageChange}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
              <span className="text-sm text-gray-700 whitespace-nowrap">
                {paginationInfo.displayedItemsRange.start}-{paginationInfo.displayedItemsRange.end} of {paginationInfo.displayedItemsRange.total}
              </span>
              <div className="flex space-x-1">
                <button 
                  className={`p-2 transition-colors rounded-md ${
                    paginationInfo.currentPage === 1 
                      ? 'text-gray-300 cursor-not-allowed' 
                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                  }`}
                  onClick={handlePreviousPage}
                  disabled={paginationInfo.currentPage === 1}
                  title="Previous page"
                >
                  <NavigateBeforeIcon className="w-5 h-5" />
                </button>
                <button 
                  className={`p-2 transition-colors rounded-md ${
                    paginationInfo.currentPage >= paginationInfo.totalPages 
                      ? 'text-gray-300 cursor-not-allowed' 
                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                  }`}
                  onClick={handleNextPage}
                  disabled={paginationInfo.currentPage >= paginationInfo.totalPages}
                  title="Next page"
                >
                  <NavigateNextIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right Drawer */}
      {isComponentMounted && (
        <RightDrawer
          isOpen={showForm}
          onClose={handleFormClose}
          title={editingUser ? 'Edit User' : 'Add New User'}
        >
          <UserDrawerForm
            ref={userFormRef}
            user={editingUser}
            onClose={handleFormClose}
            onSubmit={handleFormClose}
          />
        </RightDrawer>
      )}

      {isComponentMounted && (
        <DeleteConfirmation
          isOpen={deleteConfirmation.isOpen}
          userName={deleteConfirmation.userName}
          onConfirm={confirmDelete}
          onCancel={cancelDelete}
          isDeleting={isDeleting}
        />
      )}

      {/* User Preview Modal */}
      {previewUser && (
        <UserPreviewModal
          user={previewUser}
          isOpen={showPreviewModal}
          onClose={handleClosePreview}
        />
      )}
    </div>
  );
};

export default UserTable;
