import React, { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Transaction, Category, TransactionType, AIInsights } from './types';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { AddTransactionModal } from './components/AddTransactionModal';
import { CategoryManager } from './components/CategoryManager';
import { getSpendingPatterns } from './services/geminiService';
import { PlusIcon } from './components/icons';
import { Charts } from './components/Charts';
import { Statistics } from './components/Statistics';
import { Footer } from './components/Footer';

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat1', name: 'Food', type: 'expense' },
  { id: 'cat2', name: 'Transport', type: 'expense' },
  { id: 'cat3', name: 'Stationery', type: 'expense' },
  { id: 'cat4', name: 'Entertainment', type: 'expense' },
  { id: 'cat5', name: 'Rent', type: 'expense' },
  { id: 'cat6', name: 'Other', type: 'expense' },
  { id: 'cat7', name: 'Salary', type: 'income' },
  { id: 'cat8', name: 'Stipend', type: 'income' },
  { id: 'cat9', name: 'Scholarship', type: 'income' },
];

export default function App() {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', []);
  const [categories, setCategories] = useLocalStorage<Category[]>('categories', DEFAULT_CATEGORIES);
  const [budget, setBudget] = useLocalStorage<number>('budget', 5000);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [aiInsights, setAiInsights] = useState<AIInsights>({ patterns: [], forecast: 0, depletionDays: 0 });
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const balance = totalIncome - totalExpense;

  const fetchInsights = useCallback(async () => {
    if (transactions.filter(t => t.type === 'expense').length < 3) return; // Need some data to analyze
    setIsLoadingInsights(true);
    try {
        const insights = await getSpendingPatterns(transactions, budget);
        setAiInsights(insights);
    } catch (error) {
        console.error("Failed to fetch AI insights:", error);
        // You might want to set a user-friendly error message in state here
    } finally {
        setIsLoadingInsights(false);
    }
  }, [transactions, budget]);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);
  
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const addTransaction = (transaction: Omit<Transaction, 'id' | 'date'> | Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: `txn_${Date.now()}`,
      date: 'date' in transaction ? transaction.date : new Date().toISOString(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const updateTransaction = (updatedTransaction: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTransaction.id ? updatedTransaction : t));
    setEditingTransaction(null);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsAddModalOpen(true);
  };

  const handleExportData = () => {
    if (transactions.length === 0) {
      alert('No transactions to export.');
      return;
    }

    const csvContent = [
      ['Type', 'Amount', 'Description', 'Category', 'Date'],
      ...transactions.map(t => [
        t.type,
        t.amount.toString(),
        t.description,
        categories.find(c => c.id === t.categoryId)?.name || 'Uncategorized',
        new Date(t.date).toLocaleDateString('en-IN')
      ])
    ].map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expense-tracker-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Clean up the URL after download
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };
  
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans flex flex-col">
      <div className="container mx-auto max-w-2xl p-4 pb-24 flex-1">
        <Header 
          balance={balance} 
          totalIncome={totalIncome} 
          totalExpense={totalExpense}
          onManageCategories={() => setIsCategoryModalOpen(true)}
          onExportData={handleExportData}
        />
        <main className="mt-6 space-y-6">
          <Dashboard insights={aiInsights} budget={budget} setBudget={setBudget} spent={totalExpense} isLoading={isLoadingInsights} />
          <Statistics transactions={transactions} categories={categories} />
          <Charts transactions={transactions} categories={categories} />
          <TransactionList transactions={transactions} categories={categories} onDelete={deleteTransaction} onEdit={handleEditTransaction} />
        </main>
      </div>
      <Footer />

      <div className="fixed bottom-6 right-6">
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
          aria-label="Add new transaction"
        >
          <PlusIcon className="h-8 w-8" />
        </button>
      </div>

      {isAddModalOpen && (
        <AddTransactionModal
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingTransaction(null);
          }}
          onAddTransaction={addTransaction}
          onUpdateTransaction={updateTransaction}
          categories={categories}
          editingTransaction={editingTransaction}
        />
      )}

      {isCategoryModalOpen && (
        <CategoryManager 
          categories={categories}
          setCategories={setCategories}
          onClose={() => setIsCategoryModalOpen(false)}
        />
      )}
    </div>
  );
}