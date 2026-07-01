export interface Transaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number; // positive for deposit, negative for expenses
  category: 'Salary' | 'Grocery' | 'Utilities' | 'Entertainment' | 'Shopping' | 'Transfer' | 'Other';
  date: string;
  time: string;
  status: 'Completed' | 'Pending' | 'Failed';
  referenceNumber: string;
  merchantLocation?: string;
}

export interface Contact {
  id: string;
  name: string;
  avatar: string;
  accountNumber: string;
  initials: string;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  category: string;
  icon: string;
  isPaid: boolean;
}

export interface CardState {
  isLocked: boolean;
  limit: number;
  showDetails: boolean;
}

export interface UserState {
  name: string;
  accountNumber: string; // Checking Account Number
  checkingBalance: number;
  savingsBalance: number;
  savingsAccountNumber: string;
  avatar: string;
  username: string;
  isLoggedIn: boolean;
  balance: number; // Combined balance
}
