import { User } from '../types/user';

// Sample users for seeding (can be removed in production)
export const sampleUsers: User[] = [
  {
    id: '1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    linkedinUrl: 'https://linkedin.com/in/johndoe',
    gender: 'male',
    address: {
      address: '123 Main St, Apt 4B',
      state: 1,
      city: 101,
      pin: '400001'
    },
    status: 'ACTIVE',
    createdAt: new Date('2024-01-15').toISOString(),
    updatedAt: new Date('2024-01-15').toISOString()
  },
  {
    id: '2',
    firstName: 'Sarah',
    lastName: 'Johnson',
    email: 'sarah.johnson@example.com',
    linkedinUrl: 'https://linkedin.com/in/sarahjohnson',
    gender: 'female',
    address: {
      address: '456 Oak Avenue, Suite 200',
      state: 2,
      city: 201,
      pin: '560001'
    },
    status: 'ACTIVE',
    createdAt: new Date('2024-01-20').toISOString(),
    updatedAt: new Date('2024-01-20').toISOString()
  },
  {
    id: '3',
    firstName: 'Michael',
    lastName: 'Chen',
    email: 'michael.chen@example.com',
    linkedinUrl: 'https://linkedin.com/in/michaelchen',
    gender: 'male',
    address: {
      address: '789 Corporate Boulevard, Floor 15',
      state: 3,
      city: 301,
      pin: '600001'
    },
    status: 'INACTIVE',
    createdAt: new Date('2024-01-25').toISOString(),
    updatedAt: new Date('2024-02-01').toISOString()
  },
  {
    id: '4',
    firstName: 'Emily',
    lastName: 'Davis',
    email: 'emily.davis@example.com',
    linkedinUrl: 'https://linkedin.com/in/emilydavis',
    gender: 'female',
    address: {
      address: '321 Industrial Park, Building A',
      state: 1,
      city: 102,
      pin: '411001'
    },
    status: 'ACTIVE',
    createdAt: new Date('2024-02-01').toISOString(),
    updatedAt: new Date('2024-02-01').toISOString()
  },
  {
    id: '5',
    firstName: 'Alex',
    lastName: 'Kumar',
    email: 'alex.kumar@example.com',
    linkedinUrl: 'https://linkedin.com/in/alexkumar',
    gender: 'other',
    address: {
      address: '654 Tech Valley, Innovation Center',
      state: 5,
      city: 501,
      pin: '380001'
    },
    status: 'ACTIVE',
    createdAt: new Date('2024-02-05').toISOString(),
    updatedAt: new Date('2024-02-05').toISOString()
  }
];

// Function to seed sample data
export const seedSampleData = () => {
  return sampleUsers;
};
