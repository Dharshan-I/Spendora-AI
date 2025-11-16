import React, { useMemo } from 'react';
import { Transaction, Category } from '../types';

interface StatisticsProps {
  transactions: Transaction[];
  categories: Category[];
}

export const Statistics: React.FC<StatisticsProps> = ({ transactions, categories }) => {
  const stats = useMemo(() => {
    const expenses = transactions.filter(t => t.type === 'expense');
    const income = transactions.filter(t => t.type === 'income');
    
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = income.reduce((sum, t) => sum + t.amount, 0);
    
    const avgExpense = expenses.length > 0 ? totalExpenses / expenses.length : 0;
    const avgIncome = income.length > 0 ? totalIncome / income.length : 0;
    
    // Category-wise expenses
    const categoryMap = new Map(categories.map(c => [c.id, c.name]));
    const categoryTotals = expenses.reduce((acc, t) => {
      const catName = categoryMap.get(t.categoryId) || 'Uncategorized';
      acc[catName] = (acc[catName] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);
    
    const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
    
    // Monthly breakdown (current month)
    const now = new Date();
    const currentMonthExpenses = expenses.filter(t => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
    }).reduce((sum, t) => sum + t.amount, 0);
    
    const currentMonthIncome = income.filter(t => {
      const tDate = new Date(t.date);
      return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
    }).reduce((sum, t) => sum + t.amount, 0);
    
    return {
      totalExpenses,
      totalIncome,
      avgExpense,
      avgIncome,
      topCategory: topCategory ? { name: topCategory[0], amount: topCategory[1] } : null,
      currentMonthExpenses,
      currentMonthIncome,
      transactionCount: transactions.length,
      expenseCount: expenses.length,
      incomeCount: income.length,
    };
  }, [transactions, categories]);

  const StatCard: React.FC<{ title: string; value: string | number; unit?: string; color?: string }> = ({ 
    title, 
    value, 
    unit = '',
    color = 'text-gray-900 dark:text-white'
  }) => (
    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{title}</p>
      <p className={`text-2xl font-bold ${color}`}>
        {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
        {unit && <span className="text-lg ml-1">{unit}</span>}
      </p>
    </div>
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Statistics</h2>
      
      {transactions.length === 0 ? (
        <p className="text-center text-gray-500 dark:text-gray-400 py-8">No statistics available yet. Add transactions to see insights!</p>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard 
              title="Total Transactions" 
              value={stats.transactionCount} 
              color="text-blue-600 dark:text-blue-400"
            />
            <StatCard 
              title="Avg Expense" 
              value={`₹${Math.round(stats.avgExpense)}`}
              color="text-red-600 dark:text-red-400"
            />
            <StatCard 
              title="Avg Income" 
              value={`₹${Math.round(stats.avgIncome)}`}
              color="text-green-600 dark:text-green-400"
            />
            <StatCard 
              title="This Month" 
              value={`₹${Math.round(stats.currentMonthExpenses)}`}
              color="text-orange-600 dark:text-orange-400"
            />
          </div>
          
          {stats.topCategory && (
            <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Top Spending Category</p>
              <div className="flex items-center justify-between bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 p-4 rounded-lg">
                <span className="font-semibold text-gray-800 dark:text-gray-200">{stats.topCategory.name}</span>
                <span className="text-xl font-bold text-red-600 dark:text-red-400">
                  ₹{stats.topCategory.amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

