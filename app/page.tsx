'use client';

import React from 'react';
import AppLayout from '../components/ui/AppLayout';
import UserTable from '../components/UserTable';
import StateDebug from '../components/debug/StateDebug';

export default function Home() {
  return (
    <AppLayout pageTitle="Customer Management" showSearch={true}>
      <div className="w-full">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              User Management
            </h2>
            <p className="text-gray-600">
              Manage your user database with full CRUD operations and persistent filters
            </p>
          </div>
          <UserTable />
        </div>
      </div>
    </AppLayout>
  );
}
