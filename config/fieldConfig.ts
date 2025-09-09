export interface FieldConfig {
  required: boolean;
  editable: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  patternMessage?: string;
  placeholder?: string;
  helpText?: string;
}

export interface ValidationConfig {
  firstName: FieldConfig;
  lastName: FieldConfig;
  email: FieldConfig;
  linkedinUrl: FieldConfig;
  gender: FieldConfig;
  address: FieldConfig;
  state: FieldConfig;
  city: FieldConfig;
  pin: FieldConfig;
  image: FieldConfig;
  status: FieldConfig;
}

// Professional validation patterns
const PATTERNS = {
  // Only letters, spaces, hyphens, and apostrophes for names
  NAME: /^[a-zA-Z\s\-']+$/,
  // Standard email pattern
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  // LinkedIn URL pattern
  LINKEDIN: /^https?:\/\/(www\.)?linkedin\.com\/(in|company)\/[\w-]+\/?$/,
  // PIN code pattern (6 digits)
  PIN: /^\d{6}$/,
  // Address pattern (letters, numbers, spaces, common punctuation)
  ADDRESS: /^[a-zA-Z0-9\s\-.,#/()]+$/
};

export const fieldConfig: ValidationConfig = {
  firstName: {
    required: true,
    editable: true,
    minLength: 2,
    maxLength: 50,
    pattern: PATTERNS.NAME,
    patternMessage: 'First name can only contain letters, spaces, hyphens, and apostrophes',
    placeholder: 'Enter first name',
    helpText: 'Enter your legal first name'
  },
  lastName: {
    required: false, // Made optional as requested
    editable: true,
    minLength: 1, // Reduced minimum since it's optional - any content is acceptable
    maxLength: 50,
    pattern: PATTERNS.NAME,
    patternMessage: 'Last name can only contain letters, spaces, hyphens, and apostrophes',
    placeholder: 'Enter last name (optional)',
    helpText: 'Enter your legal last name (optional)'
  },
  email: {
    required: true,
    editable: true,
    minLength: 5,
    maxLength: 100,
    pattern: PATTERNS.EMAIL,
    patternMessage: 'Please enter a valid email address',
    placeholder: 'Enter email address',
    helpText: 'Enter a valid email address'
  },
  linkedinUrl: {
    required: true,
    editable: true,
    minLength: 10,
    maxLength: 200,
    pattern: PATTERNS.LINKEDIN,
    patternMessage: 'Please enter a valid LinkedIn URL (e.g., https://linkedin.com/in/username)',
    placeholder: 'https://linkedin.com/in/username',
    helpText: 'Enter your LinkedIn profile URL'
  },
  gender: {
    required: true,
    editable: true,
    placeholder: 'Search or select gender...',
    helpText: 'Select your gender'
  },
  address: {
    required: true,
    editable: true,
    minLength: 10,
    maxLength: 500,
    pattern: PATTERNS.ADDRESS,
    patternMessage: 'Address contains invalid characters',
    placeholder: 'Enter complete address including area, landmark, and nearby places...',
    helpText: 'Enter your complete residential address'
  },
  state: {
    required: true,
    editable: true,
    placeholder: 'Search or select state...',
    helpText: 'Select your state/province'
  },
  city: {
    required: true,
    editable: true,
    placeholder: 'Search or select city...',
    helpText: 'Select your city'
  },
  pin: {
    required: true,
    editable: true,
    minLength: 6,
    maxLength: 6,
    pattern: PATTERNS.PIN,
    patternMessage: 'PIN code must be exactly 6 digits',
    placeholder: 'Enter 6-digit PIN code',
    helpText: 'Enter your postal/ZIP code'
  },
  image: {
    required: false,
    editable: true,
    helpText: 'Upload your profile picture (optional)'
  },
  status: {
    required: true,
    editable: true,
    helpText: 'Set account status'
  }
};

// Export patterns for use in validation
export { PATTERNS };

// Helper function to get field config
export const getFieldConfig = (fieldName: keyof ValidationConfig): FieldConfig => {
  return fieldConfig[fieldName];
};

// Helper function to check if field is required
export const isFieldRequired = (fieldName: keyof ValidationConfig): boolean => {
  return fieldConfig[fieldName].required;
};

// Helper function to check if field is editable
export const isFieldEditable = (fieldName: keyof ValidationConfig): boolean => {
  return fieldConfig[fieldName].editable;
};
