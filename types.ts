
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  categoryId: string;
  date: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
}

export interface AIInsights {
    patterns: string[];
    forecast: number;
    depletionDays: number | null;
}
