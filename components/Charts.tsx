import React, { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { subDays, format, eachDayOfInterval, isSameDay } from 'date-fns';
import { Transaction, Category } from '../types';
import { ChartPieIcon, CalendarIcon } from './icons';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface ChartsProps {
  transactions: Transaction[];
  categories: Category[];
}

const processChartData = (transactions: Transaction[], type: 'income' | 'expense') => {
  const endDate = new Date();
  const startDate = subDays(endDate, 6);
  const dateInterval = eachDayOfInterval({ start: startDate, end: endDate });
  
  const labels = dateInterval.map(date => format(date, 'EEE')); // Mon, Tue, etc.
  
  const data = dateInterval.map(day => {
    return transactions
      .filter(t => t.type === type && isSameDay(new Date(t.date), day))
      .reduce((sum, t) => sum + t.amount, 0);
  });
  
  return { labels, data };
};

export const Charts: React.FC<ChartsProps> = ({ transactions, categories }) => {
  const [activeTab, setActiveTab] = useState<'weekly' | 'category'>('weekly');
  
  const expenseChartData = processChartData(transactions, 'expense');
  const incomeChartData = processChartData(transactions, 'income');
  
  // Calculate category breakdown for expenses
  const categoryMap = new Map(categories.map(c => [c.id, c]));
  const categoryBreakdown = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const categoryName = categoryMap.get(t.categoryId)?.name || 'Uncategorized';
      acc[categoryName] = (acc[categoryName] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const categoryLabels = Object.keys(categoryBreakdown);
  const categoryAmounts = Object.values(categoryBreakdown);
  
  // Color palette for pie chart
  const colors = [
    'rgba(239, 68, 68, 0.8)',   // Red
    'rgba(59, 130, 246, 0.8)',  // Blue
    'rgba(34, 197, 94, 0.8)',   // Green
    'rgba(251, 191, 36, 0.8)',  // Yellow
    'rgba(168, 85, 247, 0.8)',  // Purple
    'rgba(236, 72, 153, 0.8)',  // Pink
    'rgba(249, 115, 22, 0.8)',  // Orange
    'rgba(20, 184, 166, 0.8)',  // Teal
  ];

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        font: {
            size: 16,
            weight: '600' as const,
        },
        padding: {
            bottom: 16
        }
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(context.parsed.y);
            }
            return label;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
            callback: function(value: any) {
                if (typeof value === 'number') {
                    if (value >= 1000) {
                        return `₹${value / 1000}k`;
                    }
                    return `₹${value}`;
                }
                return value;
            }
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          padding: 15,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            // For pie charts, the value is directly in context.parsed or context.raw
            const value = typeof context.parsed === 'number' ? context.parsed : (context.raw || 0);
            const total = (context.dataset.data as number[]).reduce((a: number, b: number) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
            return `${label}: ₹${value.toLocaleString('en-IN')} (${percentage}%)`;
          }
        }
      }
    }
  };

  const expenseData = {
    labels: expenseChartData.labels,
    datasets: [
      {
        label: 'Expense',
        data: expenseChartData.data,
        backgroundColor: 'rgba(239, 68, 68, 0.6)',
        borderColor: 'rgba(239, 68, 68, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const incomeData = {
    labels: incomeChartData.labels,
    datasets: [
      {
        label: 'Income',
        data: incomeChartData.data,
        backgroundColor: 'rgba(34, 197, 94, 0.6)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const categoryData = {
    labels: categoryLabels,
    datasets: [
      {
        label: 'Amount',
        data: categoryAmounts,
        backgroundColor: colors.slice(0, categoryLabels.length),
        borderColor: colors.slice(0, categoryLabels.length).map(c => c.replace('0.8', '1')),
        borderWidth: 2,
      },
    ],
  };

  const hasData = transactions.length > 0;
  const hasExpenseData = categoryAmounts.length > 0;

  // Create pie chart options with title
  const pieOptionsWithTitle = {
    ...pieOptions,
    plugins: {
      ...pieOptions.plugins,
      title: {
        display: true,
        text: 'Expense by Category',
        font: {
          size: 16,
          weight: '600' as const,
        },
      },
    },
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Charts & Analytics</h2>
        <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('weekly')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'weekly'
                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow'
                : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            <CalendarIcon className="h-4 w-4" />
            <span>Weekly</span>
          </button>
          <button
            onClick={() => setActiveTab('category')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center space-x-2 ${
              activeTab === 'category'
                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow'
                : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            <ChartPieIcon className="h-4 w-4" />
            <span>Category</span>
          </button>
        </div>
      </div>

      {activeTab === 'weekly' ? (
        hasData ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="h-64">
              <Bar options={{...barOptions, plugins: {...barOptions.plugins, title: {...barOptions.plugins.title, text: 'Weekly Expenses'}}}} data={expenseData} />
            </div>
            <div className="h-64">
              <Bar options={{...barOptions, plugins: {...barOptions.plugins, title: {...barOptions.plugins.title, text: 'Weekly Income'}}}} data={incomeData} />
            </div>
          </div>
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">Not enough data to display charts.</p>
        )
      ) : (
        hasExpenseData ? (
          <div className="h-80">
            <Pie options={pieOptionsWithTitle} data={categoryData} />
          </div>
        ) : (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">No expense data to display category breakdown.</p>
        )
      )}
    </div>
  );
};
