
import React, { useState, useMemo } from 'react';
import { Transaction, Category, TransactionType } from '../types';
import { TrashIcon, PencilIcon, MagnifyingGlassIcon, FunnelIcon, XCircleIcon } from './icons';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
}

const TransactionItem: React.FC<{ transaction: Transaction; categoryName: string; onDelete: (id: string) => void; onEdit: (transaction: Transaction) => void; }> = ({ transaction, categoryName, onDelete, onEdit }) => {
    const isIncome = transaction.type === 'income';
    const amountColor = isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400';
    const sign = isIncome ? '+' : '-';
  
    return (
      <li className="flex items-center justify-between p-4 bg-white dark:bg-gray-800/50 rounded-lg group hover:shadow-md transition-shadow">
        <div className="flex items-center space-x-4">
            <div className={`p-2 rounded-full ${isIncome ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                <span className={`font-bold text-lg ${amountColor}`}>{sign}</span>
            </div>
            <div>
                <p className="font-semibold text-gray-800 dark:text-gray-200">{transaction.description}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{categoryName} · {new Date(transaction.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
            </div>
        </div>
        <div className="flex items-center space-x-4">
            <p className={`font-bold text-lg ${amountColor}`}>{sign}₹{transaction.amount.toLocaleString('en-IN')}</p>
            <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                    onClick={() => onEdit(transaction)} 
                    className="text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                    aria-label="Edit transaction"
                >
                    <PencilIcon className="h-5 w-5" />
                </button>
                <button 
                    onClick={() => onDelete(transaction.id)} 
                    className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                    aria-label="Delete transaction"
                >
                    <TrashIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
      </li>
    );
  };
  
export const TransactionList: React.FC<TransactionListProps> = ({ transactions, categories, onDelete, onEdit }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);

  const categoryMap = new Map(categories.map(c => [c.id, c.name]));

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = searchQuery === '' || 
        t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        categoryMap.get(t.categoryId)?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesType = filterType === 'all' || t.type === filterType;
      const matchesCategory = filterCategory === 'all' || t.categoryId === filterCategory;

      return matchesSearch && matchesType && matchesCategory;
    });
  }, [transactions, searchQuery, filterType, filterCategory, categoryMap]);

  const expenseCategories = categories.filter(c => c.type === 'expense');
  const incomeCategories = categories.filter(c => c.type === 'income');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-4">
      <div className="flex justify-between items-center mb-4 px-2">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Recent Transactions</h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-lg transition-colors ${showFilters ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
            aria-label="Toggle filters"
          >
            <FunnelIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mb-4 px-2 space-y-3">
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              aria-label="Clear search"
            >
              <XCircleIcon className="h-5 w-5" />
            </button>
          )}
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as TransactionType | 'all')}
                className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
              >
                <option value="all">All</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-gray-100"
              >
                <option value="all">All Categories</option>
                {filterType === 'expense' || filterType === 'all'
                  ? expenseCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))
                  : null}
                {filterType === 'income' || filterType === 'all'
                  ? incomeCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))
                  : null}
              </select>
            </div>
          </div>
        )}
      </div>

      {filteredTransactions.length === 0 ? (
        <p className="text-center text-gray-500 dark:text-gray-400 py-8">
          {searchQuery || filterType !== 'all' || filterCategory !== 'all' 
            ? 'No transactions match your filters.' 
            : 'No transactions yet!'}
        </p>
      ) : (
        <ul className="space-y-2">
          {filteredTransactions.map(t => (
            <TransactionItem 
              key={t.id} 
              transaction={t} 
              categoryName={categoryMap.get(t.categoryId) || 'Uncategorized'} 
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))}
        </ul>
      )}
    </div>
  );
};
