import React, { useState, useEffect, useRef } from 'react';
import { Transaction, Category, TransactionType } from '../types';
import { getCategorySuggestion } from '../services/geminiService';
import { XMarkIcon, CalendarIcon } from './icons';

interface AddTransactionModalProps {
  onClose: () => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'date'> | Omit<Transaction, 'id'>) => void;
  onUpdateTransaction?: (transaction: Transaction) => void;
  categories: Category[];
  editingTransaction?: Transaction | null;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ onClose, onAddTransaction, onUpdateTransaction, categories, editingTransaction }) => {
  const isEditing = !!editingTransaction;
  const [type, setType] = useState<TransactionType>(editingTransaction?.type || 'expense');
  const [amount, setAmount] = useState(editingTransaction?.amount.toString() || '');
  const [description, setDescription] = useState(editingTransaction?.description || '');
  const [categoryId, setCategoryId] = useState(editingTransaction?.categoryId || '');
  const [date, setDate] = useState(editingTransaction ? editingTransaction.date.split('T')[0] : new Date().toISOString().split('T')[0]);
  const [isSuggesting, setIsSuggesting] = useState(false);

  // Fix: Changed NodeJS.Timeout to number, which is the correct type for setTimeout's return value in a browser environment.
  const descriptionRef = useRef<number | null>(null);

  const filteredCategories = categories.filter(c => c.type === type);

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(editingTransaction.amount.toString());
      setDescription(editingTransaction.description);
      setCategoryId(editingTransaction.categoryId);
      setDate(editingTransaction.date.split('T')[0]);
    } else {
      // Reset form when not editing
      setType('expense');
      setAmount('');
      setDescription('');
      setCategoryId('');
      setDate(new Date().toISOString().split('T')[0]);
    }
  }, [editingTransaction]);

  useEffect(() => {
    // Reset category if type changes and selected category is not valid
    const validCategory = filteredCategories.find(c => c.id === categoryId);
    if (!validCategory && filteredCategories.length > 0) {
      setCategoryId(filteredCategories[0].id);
    }
  }, [type, filteredCategories]); // Removed categoryId from dependencies to avoid infinite loop

  useEffect(() => {
    // Cleanup timeout on unmount
    return () => {
      if (descriptionRef.current) {
        clearTimeout(descriptionRef.current);
      }
    };
  }, []);

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDescription = e.target.value;
    setDescription(newDescription);

    if (descriptionRef.current) {
        clearTimeout(descriptionRef.current);
    }
    
    if (newDescription.trim().length > 5) { // Suggest after a few words
        descriptionRef.current = setTimeout(async () => {
            setIsSuggesting(true);
            try {
                const suggestedCategoryName = await getCategorySuggestion(newDescription, filteredCategories);
                const suggestedCategory = filteredCategories.find(c => c.name.toLowerCase() === suggestedCategoryName.toLowerCase());
                if (suggestedCategory) {
                    setCategoryId(suggestedCategory.id);
                }
            } catch (error) {
                console.error("Failed to get category suggestion:", error);
            } finally {
                setIsSuggesting(false);
            }
        }, 1000); // 1-second debounce
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (numericAmount > 0 && description && categoryId) {
      if (isEditing && editingTransaction && onUpdateTransaction) {
        onUpdateTransaction({
          ...editingTransaction,
          type,
          amount: numericAmount,
          description,
          categoryId,
          date: new Date(date).toISOString(),
        });
      } else {
        // Include the date when adding a new transaction
        onAddTransaction({ type, amount: numericAmount, description, categoryId, date: new Date(date).toISOString() });
      }
      onClose();
    } else {
        alert("Please fill all fields correctly.");
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4 animate-fadeIn">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md m-auto transform transition-all animate-slideUp">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold">{isEditing ? 'Edit Transaction' : 'Add Transaction'}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                <XMarkIcon className="h-6 w-6" />
            </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <div className="flex rounded-lg bg-gray-200 dark:bg-gray-700 p-1">
              <button type="button" onClick={() => setType('expense')} className={`w-1/2 py-2 rounded-md font-semibold text-sm transition-colors ${type === 'expense' ? 'bg-white dark:bg-gray-800 shadow' : 'text-gray-600 dark:text-gray-300'}`}>Expense</button>
              <button type="button" onClick={() => setType('income')} className={`w-1/2 py-2 rounded-md font-semibold text-sm transition-colors ${type === 'income' ? 'bg-white dark:bg-gray-800 shadow' : 'text-gray-600 dark:text-gray-300'}`}>Income</button>
            </div>
          </div>
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Amount</label>
            <input type="number" id="amount" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="block w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-gray-100" required />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <input type="text" id="description" value={description} onChange={handleDescriptionChange} placeholder="e.g., Coffee with friends" className="block w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-gray-100" required />
          </div>
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Date</label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input type="date" id="date" value={date} onChange={(e) => setDate(e.target.value)} max={new Date().toISOString().split('T')[0]} className="block w-full pl-10 pr-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-gray-100" required />
            </div>
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
            <div className="relative">
                <select id="category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="block w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-10 text-gray-900 dark:text-gray-100" required>
                {filteredCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {isSuggesting && <div className="absolute inset-y-0 right-3 flex items-center"><div className="w-4 h-4 border-2 border-t-transparent border-blue-500 rounded-full animate-spin"></div></div>}
            </div>
          </div>
          <div className="pt-2">
            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
              {isEditing ? 'Update Transaction' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};