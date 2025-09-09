'use client';

import React from 'react';
import { useAppSelector } from '../../store/hooks';

interface StateDebugProps {
  show?: boolean;
}

const StateDebug: React.FC<StateDebugProps> = ({ show = false }) => {
  const { users, loading, totalCount, lastFetch } = useAppSelector((state) => state.users);
  const { filters, appliedFilters, showFilters } = useAppSelector((state) => state.filters);

  if (!show) return null;

  return (
    <div className="fixed bottom-4 right-4 bg-gray-900 text-white p-4 rounded-lg max-w-sm text-xs font-mono z-50">
      <div className="mb-2 font-bold">Redux State Debug</div>
      <div className="space-y-1 text-xs">
        <div>Users: {users.length}</div>
        <div>Total: {totalCount}</div>
        <div>Loading: {loading ? 'Yes' : 'No'}</div>
        <div>Last Fetch: {lastFetch ? new Date(lastFetch).toLocaleTimeString() : 'Never'}</div>
        <div className="border-t border-gray-700 pt-2 mt-2">
          <div>Show Filters: {showFilters ? 'Yes' : 'No'}</div>
          <div>Active Filters:</div>
          {Object.entries(appliedFilters).map(([key, value]) => 
            value ? <div key={key}>  {key}: {value}</div> : null
          )}
        </div>
      </div>
    </div>
  );
};

export default StateDebug;
