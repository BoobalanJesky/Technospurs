import { UserFormData, ValidationError } from '../types/user';
import { fieldConfig, getFieldConfig, PATTERNS } from '../config/fieldConfig';

export const validateUserForm = (data: UserFormData): ValidationError[] => {
  const errors: ValidationError[] = [];

  // First Name validation
  const firstNameConfig = getFieldConfig('firstName');
  if (firstNameConfig.required && !data.firstName.trim()) {
    errors.push({ field: 'firstName', message: 'First name is required' });
  } else if (data.firstName.trim()) {
    if (firstNameConfig.minLength && data.firstName.length < firstNameConfig.minLength) {
      errors.push({ field: 'firstName', message: `First name must be at least ${firstNameConfig.minLength} characters` });
    } else if (firstNameConfig.maxLength && data.firstName.length > firstNameConfig.maxLength) {
      errors.push({ field: 'firstName', message: `First name must not exceed ${firstNameConfig.maxLength} characters` });
    } else if (firstNameConfig.pattern && !firstNameConfig.pattern.test(data.firstName)) {
      errors.push({ field: 'firstName', message: firstNameConfig.patternMessage || 'First name format is invalid' });
    }
  }

  // Last Name validation (now optional)
  const lastNameConfig = getFieldConfig('lastName');
  if (lastNameConfig.required && !data.lastName.trim()) {
    errors.push({ field: 'lastName', message: 'Last name is required' });
  } else if (data.lastName.trim()) { // Only validate if there's content
    if (lastNameConfig.minLength && data.lastName.length < lastNameConfig.minLength) {
      errors.push({ field: 'lastName', message: `Last name must be at least ${lastNameConfig.minLength} characters` });
    } else if (lastNameConfig.maxLength && data.lastName.length > lastNameConfig.maxLength) {
      errors.push({ field: 'lastName', message: `Last name must not exceed ${lastNameConfig.maxLength} characters` });
    } else if (lastNameConfig.pattern && !lastNameConfig.pattern.test(data.lastName)) {
      errors.push({ field: 'lastName', message: lastNameConfig.patternMessage || 'Last name format is invalid' });
    }
  }

  // Email validation
  const emailConfig = getFieldConfig('email');
  if (emailConfig.required && !data.email.trim()) {
    errors.push({ field: 'email', message: 'Email is required' });
  } else if (data.email.trim()) {
    if (emailConfig.minLength && data.email.length < emailConfig.minLength) {
      errors.push({ field: 'email', message: `Email must be at least ${emailConfig.minLength} characters` });
    } else if (emailConfig.maxLength && data.email.length > emailConfig.maxLength) {
      errors.push({ field: 'email', message: `Email must not exceed ${emailConfig.maxLength} characters` });
    } else if (emailConfig.pattern && !emailConfig.pattern.test(data.email)) {
      errors.push({ field: 'email', message: emailConfig.patternMessage || 'Please enter a valid email address' });
    }
  }

  // LinkedIn URL validation
  const linkedinConfig = getFieldConfig('linkedinUrl');
  if (linkedinConfig.required && !data.linkedinUrl.trim()) {
    errors.push({ field: 'linkedinUrl', message: 'LinkedIn URL is required' });
  } else if (data.linkedinUrl.trim()) {
    if (linkedinConfig.minLength && data.linkedinUrl.length < linkedinConfig.minLength) {
      errors.push({ field: 'linkedinUrl', message: `LinkedIn URL must be at least ${linkedinConfig.minLength} characters` });
    } else if (linkedinConfig.maxLength && data.linkedinUrl.length > linkedinConfig.maxLength) {
      errors.push({ field: 'linkedinUrl', message: `LinkedIn URL must not exceed ${linkedinConfig.maxLength} characters` });
    } else if (linkedinConfig.pattern && !linkedinConfig.pattern.test(data.linkedinUrl)) {
      errors.push({ field: 'linkedinUrl', message: linkedinConfig.patternMessage || 'Please enter a valid LinkedIn URL' });
    }
  }

  // Gender validation
  const genderConfig = getFieldConfig('gender');
  if (genderConfig.required && !data.gender) {
    errors.push({ field: 'gender', message: 'Gender is required' });
  }

  // Address validation
  const addressConfig = getFieldConfig('address');
  if (addressConfig.required && !data.address.address.trim()) {
    errors.push({ field: 'address.address', message: 'Address is required' });
  } else if (data.address.address.trim()) {
    if (addressConfig.minLength && data.address.address.length < addressConfig.minLength) {
      errors.push({ field: 'address.address', message: `Address must be at least ${addressConfig.minLength} characters` });
    } else if (addressConfig.maxLength && data.address.address.length > addressConfig.maxLength) {
      errors.push({ field: 'address.address', message: `Address must not exceed ${addressConfig.maxLength} characters` });
    } else if (addressConfig.pattern && !addressConfig.pattern.test(data.address.address)) {
      errors.push({ field: 'address.address', message: addressConfig.patternMessage || 'Address contains invalid characters' });
    }
  }

  // State validation
  const stateConfig = getFieldConfig('state');
  if (stateConfig.required && !data.address.state) {
    errors.push({ field: 'address.state', message: 'State is required' });
  }

  // City validation
  const cityConfig = getFieldConfig('city');
  if (cityConfig.required && !data.address.city) {
    errors.push({ field: 'address.city', message: 'City is required' });
  }

  // PIN validation
  const pinConfig = getFieldConfig('pin');
  if (pinConfig.required && !data.address.pin.trim()) {
    errors.push({ field: 'address.pin', message: 'PIN code is required' });
  } else if (data.address.pin.trim()) {
    if (pinConfig.pattern && !pinConfig.pattern.test(data.address.pin)) {
      errors.push({ field: 'address.pin', message: pinConfig.patternMessage || 'PIN code must be exactly 6 digits' });
    }
  }

  return errors;
};

// Validate individual field (for real-time validation)
export const validateField = (fieldName: string, value: any, formData?: UserFormData): ValidationError | null => {
  const fieldPath = fieldName.split('.');
  let config: any;
  let actualValue: any = value;

  // Handle nested fields
  if (fieldPath[0] === 'address') {
    config = getFieldConfig(fieldPath[1] as any);
  } else {
    config = getFieldConfig(fieldName as any);
  }

  if (!config) return null;

  // Handle different field types
  if (fieldName === 'firstName' || fieldName === 'lastName') {
    // For optional fields (like lastName), only validate if there's content
    const isOptional = !config.required;
    const hasContent = actualValue && actualValue.trim();
    
    if (config.required && !actualValue.trim()) {
      return { field: fieldName, message: `${fieldName === 'firstName' ? 'First' : 'Last'} name is required` };
    }
    
    // Only validate format/length if field has content (for both required and optional fields)
    if (hasContent) {
      if (config.minLength && actualValue.length < config.minLength) {
        return { field: fieldName, message: `${fieldName === 'firstName' ? 'First' : 'Last'} name must be at least ${config.minLength} characters` };
      }
      if (config.maxLength && actualValue.length > config.maxLength) {
        return { field: fieldName, message: `${fieldName === 'firstName' ? 'First' : 'Last'} name must not exceed ${config.maxLength} characters` };
      }
      if (config.pattern && !config.pattern.test(actualValue)) {
        return { field: fieldName, message: config.patternMessage || `${fieldName === 'firstName' ? 'First' : 'Last'} name format is invalid` };
      }
    }
  } else if (fieldName === 'email') {
    if (config.required && !actualValue.trim()) {
      return { field: fieldName, message: 'Email is required' };
    }
    if (actualValue.trim() && config.pattern && !config.pattern.test(actualValue)) {
      return { field: fieldName, message: config.patternMessage || 'Please enter a valid email address' };
    }
  } else if (fieldName === 'linkedinUrl') {
    if (config.required && !actualValue.trim()) {
      return { field: fieldName, message: 'LinkedIn URL is required' };
    }
    if (actualValue.trim() && config.pattern && !config.pattern.test(actualValue)) {
      return { field: fieldName, message: config.patternMessage || 'Please enter a valid LinkedIn URL' };
    }
  } else if (fieldName === 'gender') {
    if (config.required && !actualValue) {
      return { field: fieldName, message: 'Gender is required' };
    }
  } else if (fieldName === 'address.address') {
    if (config.required && !actualValue.trim()) {
      return { field: fieldName, message: 'Address is required' };
    }
    if (actualValue.trim()) {
      if (config.minLength && actualValue.length < config.minLength) {
        return { field: fieldName, message: `Address must be at least ${config.minLength} characters` };
      }
      if (config.maxLength && actualValue.length > config.maxLength) {
        return { field: fieldName, message: `Address must not exceed ${config.maxLength} characters` };
      }
      if (config.pattern && !config.pattern.test(actualValue)) {
        return { field: fieldName, message: config.patternMessage || 'Address contains invalid characters' };
      }
    }
  } else if (fieldName === 'address.pin') {
    if (config.required && !actualValue.trim()) {
      return { field: fieldName, message: 'PIN code is required' };
    }
    if (actualValue.trim() && config.pattern && !config.pattern.test(actualValue)) {
      return { field: fieldName, message: config.patternMessage || 'PIN code must be exactly 6 digits' };
    }
  } else if (fieldName === 'address.state') {
    if (config.required && !actualValue) {
      return { field: fieldName, message: 'State is required' };
    }
  } else if (fieldName === 'address.city') {
    if (config.required && !actualValue) {
      return { field: fieldName, message: 'City is required' };
    }
  }

  return null;
};

export const getFieldError = (errors: ValidationError[], fieldName: string): string => {
  const error = errors.find(err => err.field === fieldName);
  return error ? error.message : '';
};
