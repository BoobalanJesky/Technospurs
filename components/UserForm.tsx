import React, { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { User, UserFormData } from '../types/user';
import { addUser, updateUser } from '../store/userSlice';
import { masterData, getCitiesByState } from '../data/masterData';
import { validateUserForm, getFieldError } from '../utils/validation';
import InputField from './ui/InputField';
import SelectField from './ui/SelectField';
import Button from './ui/Button';
import ValidationError from './ui/ValidationError';

interface UserFormProps {
  user?: User;
  onClose: () => void;
  onSubmit?: () => void;
}

const UserForm = ({ user, onClose, onSubmit }: UserFormProps) => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    linkedinUrl: string;
    gender: string;
    address: {
      address: string;
      state: number;
      city: number;
      pin: string;
    };
    status: 'ACTIVE' | 'INACTIVE';
  }>({
    firstName: '',
    lastName: '',
    email: '',
    linkedinUrl: '',
    gender: '',
    address: {
      address: '',
      state: 0,
      city: 0,
      pin: ''
    },
    status: 'ACTIVE'
  });

  const [errors, setErrors] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableCities, setAvailableCities] = useState([]);
  
  // Ref for the first name input field
  const firstNameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        linkedinUrl: user.linkedinUrl,
        gender: user.gender,
        address: user.address,
        status: user.status
      });
    }
  }, [user]);

  useEffect(() => {
    if (formData.address.state) {
      const cities = getCitiesByState(Number(formData.address.state));
      setAvailableCities(cities);
      
      // Reset city if it's not available in the new state
      const cityExists = cities.some(city => city.id === formData.address.city);
      if (!cityExists) {
        setFormData(prev => ({
          ...prev,
          address: { ...prev.address, city: 0 }
        }));
      }
    } else {
      setAvailableCities([]);
      setFormData(prev => ({
        ...prev,
        address: { ...prev.address, city: 0 }
      }));
    }
  }, [formData.address.state]);

  // Focus the firstName field when component mounts (for new users)
  useEffect(() => {
    if (!user && firstNameInputRef.current) {
      // Small delay to ensure the form is fully rendered
      const timer = setTimeout(() => {
        firstNameInputRef.current?.focus();
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [user]);

  const handleInputChange = (field: string, value: string | number) => {
    const fieldParts = field.split('.');
    
    if (fieldParts.length === 1) {
      setFormData(prev => ({ ...prev, [field]: value }));
    } else if (fieldParts[0] === 'address') {
      setFormData(prev => ({
        ...prev,
        address: { ...prev.address, [fieldParts[1]]: value }
      }));
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setIsSubmitting(true);

    const validationErrors = validateUserForm(formData);
    setErrors(validationErrors);

    if (validationErrors.length === 0) {
      try {
        if (user) {
          dispatch(updateUser({ id: user.id, data: formData }));
        } else {
          dispatch(addUser(formData));
        }
        
        onSubmit?.();
        onClose();
      } catch (error) {
        console.error('Error saving user:', error);
      }
    }

    setIsSubmitting(false);
  };

  const isEditMode = !!user;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="text-xl font-semibold text-gray-900">
            {isEditMode ? 'Edit User' : 'Add New User'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField
                ref={firstNameInputRef}
                label="First Name"
                value={formData.firstName}
                onChange={(value) => handleInputChange('firstName', value)}
                placeholder="Enter first name"
                required
                error={getFieldError(errors, 'firstName')}
              />

              <InputField
                label="Last Name"
                value={formData.lastName}
                onChange={(value) => handleInputChange('lastName', value)}
                placeholder="Enter last name"
                required
                error={getFieldError(errors, 'lastName')}
              />

              <InputField
                label="Email"
                type="email"
                value={formData.email}
                onChange={(value) => handleInputChange('email', value)}
                placeholder="Enter email address"
                required
                error={getFieldError(errors, 'email')}
              />

              <InputField
                label="LinkedIn URL"
                type="url"
                value={formData.linkedinUrl}
                onChange={(value) => handleInputChange('linkedinUrl', value)}
                placeholder="https://linkedin.com/in/username"
                required
                error={getFieldError(errors, 'linkedinUrl')}
              />

              <SelectField
                label="Gender"
                value={formData.gender}
                onChange={(value) => handleInputChange('gender', value)}
                options={masterData.genders}
                placeholder="Select gender"
                required
                error={getFieldError(errors, 'gender')}
              />
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Address</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <InputField
                    label="Address"
                    value={formData.address.address}
                    onChange={(value) => handleInputChange('address.address', value)}
                    placeholder="Enter complete address"
                    required
                    error={getFieldError(errors, 'address.address')}
                  />
                </div>

                <SelectField
                  label="State"
                  value={formData.address.state}
                  onChange={(value) => handleInputChange('address.state', Number(value))}
                  options={masterData.states}
                  placeholder="Select state"
                  required
                  error={getFieldError(errors, 'address.state')}
                />

                <SelectField
                  label="City"
                  value={formData.address.city}
                  onChange={(value) => handleInputChange('address.city', Number(value))}
                  options={availableCities}
                  placeholder="Select city"
                  required
                  disabled={!formData.address.state}
                  error={getFieldError(errors, 'address.city')}
                />

                <InputField
                  label="PIN Code"
                  value={formData.address.pin}
                  onChange={(value) => handleInputChange('address.pin', value)}
                  placeholder="Enter PIN code"
                  required
                  error={getFieldError(errors, 'address.pin')}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {isEditMode ? 'Update User' : 'Add User'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
