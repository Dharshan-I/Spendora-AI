
import React from 'react';
import { ArrowUpRightIcon, ArrowDownLeftIcon, ArrowDownTrayIcon } from './icons';

interface HeaderProps {
  balance: number;
  totalIncome: number;
  totalExpense: number;
  onManageCategories: () => void;
  onExportData: () => void;
}

export const Header: React.FC<HeaderProps> = ({ balance, totalIncome, totalExpense, onManageCategories, onExportData }) => {
  return (
    <header className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6">
      <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700 text-center">
        <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">Spendora AI</h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">AI-Powered Expense Tracker</p>
      </div>
      <div className="flex justify-between items-center mb-4">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Current Balance</p>
          <p className="text-4xl font-bold text-gray-900 dark:text-white">₹{balance.toLocaleString('en-IN')}</p>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={onExportData}
            className="text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium py-2 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center space-x-2"
            title="Export data"
          >
            <ArrowDownTrayIcon className="h-4 w-4" />
            <span>Export</span>
          </button>
          <button 
            onClick={onManageCategories}
            className="text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium py-2 px-4 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Manage Categories
          </button>
        </div>
      </div>
      <div className="flex justify-between items-center text-sm mt-6 border-t border-gray-200 dark:border-gray-700 pt-4">
        <div className="flex items-center space-x-2">
          <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-full">
            <ArrowUpRightIcon className="h-4 w-4 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Income</p>
            <p className="font-semibold text-green-600 dark:text-green-400">₹{totalIncome.toLocaleString('en-IN')}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="bg-red-100 dark:bg-red-900/50 p-2 rounded-full">
            <ArrowDownLeftIcon className="h-4 w-4 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Expenses</p>
            <p className="font-semibold text-red-600 dark:text-red-400">₹{totalExpense.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
