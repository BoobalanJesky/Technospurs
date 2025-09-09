export interface Address {
  address: string;
  state: number;
  city: number;
  pin: string;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  linkedinUrl: string;
  gender: string;
  address: Address;
  image?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  updatedAt: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  linkedinUrl: string;
  gender: string;
  image?: string;
  status: 'ACTIVE' | 'INACTIVE';
  address: Address;
}
