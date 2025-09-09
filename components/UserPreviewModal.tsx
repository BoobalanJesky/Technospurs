import React from 'react';
import { User } from '../types/user';
import { formatDateToIST } from '../utils/dateUtils';
import { masterData } from '../data/masterData';
import CloseIcon from '@mui/icons-material/Close';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import UpdateIcon from '@mui/icons-material/Update';

interface UserPreviewModalProps {
  user: User;
  isOpen: boolean;
  onClose: () => void;
}

const UserPreviewModal = ({ user, isOpen, onClose }: UserPreviewModalProps) => {
  if (!isOpen) return null;

  const getStateName = (stateId: number) => {
    const state = masterData.states.find(s => s.id === stateId);
    return state?.name || 'N/A';
  };

  const getCityName = (cityId: number) => {
    // Find city across all states
    for (const state of masterData.states) {
      const city = state.cities.find(c => c.id === cityId);
      if (city) return city.name;
    }
    return 'N/A';
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1100] p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-400 to-yellow-400 p-6 rounded-t-xl">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                {user.image ? (
                  <img 
                    src={user.image} 
                    alt={`${user.firstName} ${user.lastName}`}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                ) : (
                  <PersonIcon className="w-8 h-8 text-white" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  {user.firstName} {user.lastName}
                </h2>
                <div className="flex items-center mt-1">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    user.status === 'ACTIVE' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {user.status}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
            >
              <CloseIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Personal Information */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <PersonIcon className="w-5 h-5 mr-2 text-orange-500" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">First Name</label>
                <p className="text-gray-900 font-medium">{user.firstName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Last Name</label>
                <p className="text-gray-900 font-medium">{user.lastName || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Gender</label>
                <p className="text-gray-900 font-medium capitalize">{user.gender || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <EmailIcon className="w-5 h-5 mr-2 text-blue-500" />
              Contact Information
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-600">Email Address</label>
                <p className="text-gray-900 font-medium break-all">{user.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 flex items-center">
                  <LinkedInIcon className="w-4 h-4 mr-1" />
                  LinkedIn Profile
                </label>
                {user.linkedinUrl ? (
                  <a 
                    href={user.linkedinUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 underline break-all"
                  >
                    {user.linkedinUrl}
                  </a>
                ) : (
                  <p className="text-gray-500">N/A</p>
                )}
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="bg-green-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <LocationOnIcon className="w-5 h-5 mr-2 text-green-500" />
              Address Information
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-600">Street Address</label>
                <p className="text-gray-900 font-medium">{user.address?.address || 'N/A'}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">State</label>
                  <p className="text-gray-900 font-medium">{getStateName(user.address?.state || 0)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">City</label>
                  <p className="text-gray-900 font-medium">{getCityName(user.address?.city || 0)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">PIN Code</label>
                  <p className="text-gray-900 font-medium">{user.address?.pin || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Timestamps */}
          <div className="bg-purple-50 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <AccessTimeIcon className="w-5 h-5 mr-2 text-purple-500" />
              Record Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600 flex items-center">
                  <AccessTimeIcon className="w-4 h-4 mr-1" />
                  Created At
                </label>
                <p className="text-gray-900 font-medium">{formatDateToIST(user.createdAt)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 flex items-center">
                  <UpdateIcon className="w-4 h-4 mr-1" />
                  Last Updated
                </label>
                <p className="text-gray-900 font-medium">{formatDateToIST(user.updatedAt)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-xl">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserPreviewModal;
