// Variant 0: A = lab equipment, B = loan
export type Role = 'student' | 'staff';

export interface Equipment {
  id: string;
  name: string;
  category: string;
  location: string;
  description: string;
  totalUnits: number;
  availableUnits: number;
}

export type LoanStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Loan {
  id: string;
  resourceId: string;
  resourceName: string;
  studentUsername: string;
  quantity: number;
  startDate: string;
  endDate: string;
  status: LoanStatus;
  createdAt: string;
  optimistic?: boolean;          // only on the client, while the POST is in flight
}

export interface PageMeta { page: number; limit: number; total: number; totalPages: number }

export interface NewLoan { resourceId: string; quantity: number; startDate: string; endDate: string }
