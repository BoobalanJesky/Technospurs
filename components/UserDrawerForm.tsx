import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { User, UserFormData } from '../types/user';
import { addUser, updateUser } from '../store/userSlice';
import { masterData, getCitiesByState } from '../data/masterData';
import { validateUserForm, getFieldError, validateField } from '../utils/validation';
import { fieldConfig, getFieldConfig } from '../config/fieldConfig';
import InputField from './ui/InputField';
import TextArea from './ui/TextArea';
import SearchableDropdown from './ui/SearchableDropdown';
import Button from './ui/Button';
import IconButton from './ui/IconButton';
import Stepper from './ui/Stepper';
import Switch from './ui/Switch';
import CloseIcon from '@mui/icons-material/Close';
import SaveIcon from '@mui/icons-material/Save';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import PersonIcon from '@mui/icons-material/Person';
import HomeIcon from '@mui/icons-material/Home';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

interface UserDrawerFormProps {
  user?: User;
  onClose: () => void;
  onSubmit?: () => void;
}

export interface UserDrawerFormRef {
  handleClose: () => void;
}

const UserDrawerForm = forwardRef<UserDrawerFormRef, UserDrawerFormProps>(({ user, onClose, onSubmit }, ref) => {
  const dispatch = useDispatch();
  
  // Store original onClose function
  const originalOnClose = onClose;
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    linkedinUrl: '',
    gender: '',
    image: '',
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
    address: {
      address: '',
      state: 0,
      city: 0,
      pin: ''
    }
  });

  const [errors, setErrors]: any = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableCities, setAvailableCities]: any = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [newlyCreatedUserId, setNewlyCreatedUserId] = useState<string | null>(null);
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [isProcessingSubmit, setIsProcessingSubmit] = useState(false);
  const [submitCallCount, setSubmitCallCount] = useState(0);

  // Define stepper steps
  const steps = [
    {
      id: 'basic-info',
      title: 'Account Details',
      description: 'Enter your Account Details',
      icon: <PersonIcon className="w-5 h-5" />
    },
    {
      id: 'address-info',
      title: 'Personal Info',
      description: 'Setup Information',
      icon: <HomeIcon className="w-5 h-5" />
    }
  ];

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        linkedinUrl: user.linkedinUrl,
        gender: user.gender,
        image: user.image || '',
        status: user.status,
        address: user.address
      });
      setImagePreview(user.image || null);
    }
  }, [user]);

  useEffect(() => {
    // Prevent default drag behaviors on the entire document
    const preventDefaults = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDragEnterDoc = (e: DragEvent) => preventDefaults(e);
    const handleDragOverDoc = (e: DragEvent) => preventDefaults(e);
    const handleDropDoc = (e: DragEvent) => preventDefaults(e);

    document.addEventListener('dragenter', handleDragEnterDoc);
    document.addEventListener('dragover', handleDragOverDoc);
    document.addEventListener('drop', handleDropDoc);

    return () => {
      document.removeEventListener('dragenter', handleDragEnterDoc);
      document.removeEventListener('dragover', handleDragOverDoc);
      document.removeEventListener('drop', handleDropDoc);
    };
  }, []);

  useEffect(() => {
    if (formData.address.state) {
      const cities = getCitiesByState(Number(formData.address.state));
      setAvailableCities(cities);
      
      // Only reset city if we're not in edit mode or if city truly doesn't exist
      // This prevents the "city required" error when editing existing users
      if (!user) {
        // For new users, reset city when state changes
        const cityExists = cities.some(city => city.id === formData.address.city);
        if (!cityExists && formData.address.city !== 0) {
          setFormData(prev => ({
            ...prev,
            address: { ...prev.address, city: 0 }
          }));
        }
      } else {
        // For editing users, only reset if city truly doesn't exist in the state
        const cityExists = cities.some(city => city.id === formData.address.city);
        if (!cityExists && formData.address.city !== 0) {
          // Keep the original city ID if it exists in the data, don't reset to 0
          console.warn(`City ${formData.address.city} not found in state ${formData.address.state}`);
        }
      }
    } else {
      setAvailableCities([]);
      // Only reset city to 0 if we're not editing or if there's no state
      if (!user) {
        setFormData(prev => ({
          ...prev,
          address: { ...prev.address, city: 0 }
        }));
      }
    }
  }, [formData.address.state, user]);

  // Clear city validation errors once cities are loaded (for edit mode)
  useEffect(() => {
    if (user && availableCities.length > 0 && formData.address.city) {
      // Clear any existing city validation errors when cities load in edit mode
      setErrors((prevErrors: any[]) => 
        prevErrors.filter(error => error.field !== 'address.city')
      );
    }
  }, [availableCities, user, formData.address.city]);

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
    
    // Real-time field validation - only validate and clear errors for the specific field
    // Skip city validation if we're editing and cities haven't loaded yet
    if (field === 'address.city' && user && availableCities.length === 0) {
      // Don't validate city field if we're editing and cities haven't loaded yet
      return;
    }
    
    const fieldError = validateField(field, value, formData);
    setErrors((prevErrors: any[]) => {
      // Remove existing errors for this field
      const filteredErrors = prevErrors.filter(error => error.field !== field);
      
      // Add new error if validation failed
      if (fieldError) {
        return [...filteredErrors, fieldError];
      }
      
      return filteredErrors;
    });
  };

  const handleImageUpload = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setImagePreview(result);
        setFormData(prev => ({ ...prev, image: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleImageUpload(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set dragActive to false if we're leaving the drop zone entirely
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX;
    const y = e.clientY;
    
    if (x < rect.left || x >= rect.right || y < rect.top || y >= rect.bottom) {
      setDragActive(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleImageUpload(files[0]);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setFormData(prev => ({ ...prev, image: '' }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setFormData(prev => ({
          ...prev,
          image: result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Reset form to initial state
  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      linkedinUrl: '',
      gender: '',
      image: '',
      status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
      address: {
        address: '',
        state: 0,
        city: 0,
        pin: ''
      }
    });
    setErrors([]);
    setImagePreview(null);
    setCurrentStep(0);
    setNewlyCreatedUserId(null);
    setIsFormSubmitted(false);
    setIsProcessingSubmit(false);
    setSubmitCallCount(0);
  };

  // Custom close handler to save Step 1 data if complete
  const handleClose = async () => {
    if (isSubmitting) {
      return;
    }
    
    if (isFormSubmitted) {
      resetForm();
      return;
    }
    
    if (!user && currentStep >= 0 && !newlyCreatedUserId) { 
      const requiredFields = ['firstName', 'email', 'linkedinUrl', 'gender'];
      
      const fieldsComplete = requiredFields.every(field => {
        const value = formData[field as keyof typeof formData];
        return value && value.toString().trim() !== '';
      });
      
      if (!fieldsComplete) {
        resetForm();
        return;
      }
      
      const step1Errors = validateUserForm(formData).filter(error => 
        ['firstName', 'lastName', 'email', 'linkedinUrl', 'gender'].includes(error.field)
      );
      
      if (step1Errors.length === 0) {
        try {
          setIsSubmitting(true);
          const userId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          setNewlyCreatedUserId(userId);
          const userData = {
            ...formData,
            id: userId,
            address: formData.address || {
              address: '',
              state: 0,
              city: 0,
              pin: ''
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          dispatch(addUser(userData));
          setIsSubmitting(false);
        } catch (error) {
          console.error('Error saving user before close:', error);
          setIsSubmitting(false);
        }
      } 
    } 
    resetForm();
  };

  useImperativeHandle(ref, () => ({
    handleClose
  }));

  const handleSubmit = async (e: any) => {
    const currentCallCount = submitCallCount + 1;
    setSubmitCallCount(currentCallCount);
    e.preventDefault();
    if (isSubmitting || isProcessingSubmit || isFormSubmitted) {
      return;
    }
    setIsSubmitting(true);
    setIsProcessingSubmit(true);

    if (currentStep === 1 && !user) {
      try {
        const validationErrors = validateUserForm(formData);
        
        if (validationErrors.length > 0) {
          setErrors(validationErrors);
          setIsSubmitting(false);
          setIsProcessingSubmit(false);
          toast.error(`📝 Please fix the validation errors before submitting`, {
            autoClose: 4000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
          return;
        }
        
        setErrors([]);
        
        if (newlyCreatedUserId) {
          const completeUserData = {
            ...formData,
            updatedAt: new Date().toISOString()
          };
          
          dispatch(updateUser({ id: newlyCreatedUserId, data: completeUserData }));
          toast.success(`🎉 User "${formData.firstName} ${formData.lastName}" created successfully!`, {
            autoClose: 4000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
          
        } else {
          const userId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          const completeUserData = {
            ...formData,
            id: userId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          
          dispatch(addUser(completeUserData));
          setNewlyCreatedUserId(userId);
          
          toast.success(`🎉 User "${formData.firstName} ${formData.lastName}" created successfully!`, {
            autoClose: 4000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
        }
        
        setIsFormSubmitted(true);
        setTimeout(() => {
          onSubmit?.();
        }, 100);
        
        setTimeout(() => {
          resetForm();
          onClose();
        }, 200);
        
      } catch (error) {
        console.error('Error creating complete user:', error);
        setIsSubmitting(false);
        setIsProcessingSubmit(false);
        
        toast.error(`❌ Failed to create user "${formData.firstName} ${formData.lastName}". Please try again.`, {
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      }
    } else {
      const validationErrors = validateUserForm(formData);
      setErrors(validationErrors);

      if (validationErrors.length === 0) {
        try {
          
          if (user) {
            dispatch(updateUser({ id: user.id, data: formData }));
            toast.success(`✅ User "${formData.firstName} ${formData.lastName}" updated successfully!`, {
              autoClose: 4000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
            });
          }
          
          setIsFormSubmitted(true);
          setTimeout(() => {
            onSubmit?.();
          }, 100);
          
          setTimeout(() => {
            resetForm();
            onClose();
          }, 200);
        } catch (error) {
          console.error('Error updating user:', error);
          setIsSubmitting(false);
          setIsProcessingSubmit(false);
          toast.error(`❌ Failed to update user "${formData.firstName} ${formData.lastName}". Please try again.`, {
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
        }
      } else {
        setIsSubmitting(false);
        setIsProcessingSubmit(false);
        toast.error(`📝 Please fix the validation errors before updating`, {
          autoClose: 4000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      }
    }
  };

  const validateStep1 = () => {
    const requiredFields = ['firstName', 'email', 'linkedinUrl', 'gender']
    const fieldsComplete = requiredFields.every(field => {
      const value = formData[field as keyof typeof formData];
      return value && value.toString().trim() !== '';
    });
    
    if (!fieldsComplete) return false;
    
    const step1Errors = validateUserForm(formData).filter(error => 
      ['firstName', 'lastName', 'email', 'linkedinUrl', 'gender'].includes(error.field)
    );
    
    return step1Errors.length === 0;
  };

  const isStep1Complete = validateStep1();

  const handleNextStep = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    
    if (currentStep === 0) {
      const step1Errors = validateUserForm(formData).filter(error => 
        ['firstName', 'lastName', 'email', 'linkedinUrl', 'gender'].includes(error.field)
      );
      
      if (step1Errors.length > 0) {
        setErrors(step1Errors);
        toast.warning(`⚠️ Please complete all required fields before proceeding to the next step`, {
          autoClose: 4000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        return;
      }
      
      setErrors([]);
      
      toast.success(`✅ Basic information completed! Please fill in your address details.`, {
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      
    }
    
    if (currentStep < steps.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepClick = (stepIndex: number) => {
    if (stepIndex === 1 && currentStep === 0) {
      const step1Errors = validateUserForm(formData).filter(error => 
        ['firstName', 'lastName', 'email', 'linkedinUrl', 'gender'].includes(error.field)
      );
      
      if (step1Errors.length > 0) {
        // Show validation errors and don't proceed
        setErrors(step1Errors);
        
        // Show validation error toast for direct step click
        toast.warning(`⚠️ Please complete all required basic information before accessing address details`, {
          autoClose: 4000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        return;
      }
      
      // Clear errors if validation passes
      setErrors([]);
      
      // Show info toast when jumping to step 2
      toast.info(`📍 Moving to address information section`, {
        autoClose: 2000,
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
    
    setCurrentStep(stepIndex);
  };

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
  const cityOptions = availableCities.map((city: any) => ({
    value: city.id.toString(),
    label: city.name
  }));

  const isEditMode = !!user;

  return (
    <form onSubmit={handleSubmit} className="h-full flex flex-col">
      {/* Header */}
      <div className="flex-1 flex overflow-hidden">
        {/* Stepper Sidebar */}
          <Stepper
            steps={steps}
            currentStep={currentStep}
            onStepClick={handleStepClick}
          />

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-8">
            {currentStep === 0 && (
              <div className="space-y-6">
                {/* Basic Information */}
                <div>
                  <div className="mb-6">
                    {/* Profile Image Upload */}
                    <div className="flex justify-center mb-6">
                      <div
                        className={`relative w-32 h-32 rounded-full border-2 border-dashed transition-colors cursor-pointer ${
                          dragActive
                            ? 'border-blue-400 bg-blue-50'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                  onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onClick={() => document.getElementById('image-upload')?.click()}
                      >
                        {imagePreview ? (
                          <>
                            <img
                              src={imagePreview}
                              alt="Profile preview"
                              className="w-full h-full rounded-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage();
                              }}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors"
                            >
                              <CloseIcon className="w-3 h-3" />
                            </button>
                          </>
                        ) : (
                          <div className="flex flex-col items-center justify-center h-full text-gray-400">
                            <div className="bg-gray-100 rounded-lg p-3 mb-2">
                              <PhotoCameraIcon className="w-8 h-8" />
                            </div>
                            <span className="text-xs text-center">Click or drag image here</span>
                          </div>
                        )}
                        <input
                          id="image-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleFileInput}
                          className="hidden"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <InputField
                        label="First Name"
                        value={formData.firstName}
                        onChange={(value) => handleInputChange('firstName', value)}
                        placeholder={getFieldConfig('firstName').placeholder || "Enter first name"}
                        required={getFieldConfig('firstName').required}
                        disabled={!getFieldConfig('firstName').editable}
                        error={getFieldError(errors, 'firstName')}
                      />

                      <InputField
                        label="Last Name"
                        value={formData.lastName}
                        onChange={(value) => handleInputChange('lastName', value)}
                        placeholder={getFieldConfig('lastName').placeholder || "Enter last name"}
                        required={getFieldConfig('lastName').required}
                        disabled={!getFieldConfig('lastName').editable}
                        error={getFieldError(errors, 'lastName')}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <InputField
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={(value) => handleInputChange('email', value)}
                        placeholder={getFieldConfig('email').placeholder || "Enter email address"}
                        required={getFieldConfig('email').required}
                        disabled={!getFieldConfig('email').editable}
                        error={getFieldError(errors, 'email')}
                      />

                      <InputField
                        label="LinkedIn URL"
                        value={formData.linkedinUrl}
                        onChange={(value) => handleInputChange('linkedinUrl', value)}
                        placeholder={getFieldConfig('linkedinUrl').placeholder || "https://linkedin.com/in/username"}
                        required={getFieldConfig('linkedinUrl').required}
                        disabled={!getFieldConfig('linkedinUrl').editable}
                        error={getFieldError(errors, 'linkedinUrl')}
                      />
                    </div>

                    <SearchableDropdown
                      label="Gender"
                      value={formData.gender}
                      onChange={(value) => handleInputChange('gender', value.toString())}
                      options={genderOptions}
                      placeholder={getFieldConfig('gender').placeholder || "Search or select gender..."}
                      required={getFieldConfig('gender').required}
                      allowClear={false}
                      error={getFieldError(errors, 'gender')}
                      id="form-gender"
                    />

                    {/* Status Switch */}
                    <div className="space-y-2 mt-6">
                      <Switch
                        checked={formData.status === 'ACTIVE'}
                        onChange={(checked) => 
                          handleInputChange('status', checked ? 'ACTIVE' : 'INACTIVE')
                        }
                        label="Status"
                        id="form-status"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Personal Info */}
            {currentStep === 1 && (
              <div className="space-y-6">
                {/* Address Fields in organized layout */}
                <div className="space-y-6">
                  {/* Address - Full Width */}
                  <TextArea
                    label="Address"
                    value={formData.address.address}
                    onChange={(e) => handleInputChange('address.address', e.target.value)}
                    placeholder={getFieldConfig('address').placeholder || "Enter complete address including area, landmark, and nearby places..."}
                    required={getFieldConfig('address').required}
                    disabled={!getFieldConfig('address').editable}
                    error={getFieldError(errors, 'address.address')}
                    rows={4}
                    maxLength={getFieldConfig('address').maxLength || 500}
                    id="form-address"
                    variant="default"
                  />

                  {/* State and City - Side by Side */}
                  <div className="grid grid-cols-2 gap-6">
                    <SearchableDropdown
                      label="State"
                      value={formData.address.state.toString()}
                      onChange={(value) => {
                        handleInputChange('address.state', parseInt(value.toString()) || 0);
                        handleInputChange('address.city', 0); // Reset city when state changes
                      }}
                      options={stateOptions}
                      placeholder={getFieldConfig('state').placeholder || "Search or select state..."}
                      required={getFieldConfig('state').required}
                      allowClear={false}
                      error={getFieldError(errors, 'address.state')}
                      id="form-state"
                    />

                    <SearchableDropdown
                      label="City"
                      value={formData.address.city.toString()}
                      onChange={(value) => handleInputChange('address.city', parseInt(value.toString()) || 0)}
                      options={cityOptions}
                      placeholder={getFieldConfig('city').placeholder || "Search or select city..."}
                      disabled={!formData.address.state}
                      required={getFieldConfig('city').required}
                      allowClear={false}
                      error={getFieldError(errors, 'address.city')}
                      id="form-city"
                    />
                  </div>

                  {/* PIN Code - Full Width */}
                  <InputField
                    label="PIN Code"
                    value={formData.address.pin}
                    onChange={(value) => handleInputChange('address.pin', value)}
                    placeholder={getFieldConfig('pin').placeholder || "Enter PIN code"}
                    required={getFieldConfig('pin').required}
                    disabled={!getFieldConfig('pin').editable}
                    error={getFieldError(errors, 'address.pin')}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer with navigation buttons */}
      <div className="border-t border-gray-200 px-6 py-4 bg-white">
        <div className="flex justify-between">
          <div>
            {currentStep > 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={handlePreviousStep}
                icon={<ArrowBackIcon />}
                iconPosition="left"
              >
                Back
              </Button>
            )}
          </div>
          
          <div className="flex space-x-3">
            {currentStep < steps.length - 1 ? (
              <Button
                type="button"
                variant="premium"
                onClick={handleNextStep}
                icon={<ArrowForwardIcon />}
                iconPosition="right"
              >
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                variant="premium"
                loading={isSubmitting}
                disabled={isSubmitting}
                icon={<SaveIcon />}
                iconPosition="left"
              >
                {isEditMode ? 'Update User' : 'Add User'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
});

UserDrawerForm.displayName = 'UserDrawerForm';

export default UserDrawerForm;
