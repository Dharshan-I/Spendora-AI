
import React, { useState } from 'react';
import { Category, TransactionType } from '../types';
import { XMarkIcon, TrashIcon } from './icons';

interface CategoryManagerProps {
    categories: Category[];
    setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
    onClose: () => void;
}

export const CategoryManager: React.FC<CategoryManagerProps> = ({ categories, setCategories, onClose }) => {
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newCategoryType, setNewCategoryType] = useState<TransactionType>('expense');

    const handleAddCategory = (e: React.FormEvent) => {
        e.preventDefault();
        if (newCategoryName.trim() === '') return;

        const newCategory: Category = {
            id: `cat_${Date.now()}`,
            name: newCategoryName.trim(),
            type: newCategoryType,
        };
        setCategories(prev => [...prev, newCategory]);
        setNewCategoryName('');
    };

    const handleDeleteCategory = (id: string) => {
        setCategories(prev => prev.filter(cat => cat.id !== id));
    };

    const expenseCategories = categories.filter(c => c.type === 'expense');
    const incomeCategories = categories.filter(c => c.type === 'income');

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md m-auto transform transition-all max-h-[80vh] flex flex-col">
                <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-bold">Manage Categories</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-6">
                    <div>
                        <h3 className="font-semibold mb-2 dark:text-gray-200">Expense Categories</h3>
                        <ul className="space-y-2">
                            {expenseCategories.map(cat => (
                                <li key={cat.id} className="flex justify-between items-center bg-gray-100 dark:bg-gray-700 p-2 rounded-md">
                                    <span>{cat.name}</span>
                                    <button onClick={() => handleDeleteCategory(cat.id)} className="text-gray-400 hover:text-red-500">
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="font-semibold mb-2 dark:text-gray-200">Income Categories</h3>
                        <ul className="space-y-2">
                            {incomeCategories.map(cat => (
                                <li key={cat.id} className="flex justify-between items-center bg-gray-100 dark:bg-gray-700 p-2 rounded-md">
                                    <span>{cat.name}</span>
                                    <button onClick={() => handleDeleteCategory(cat.id)} className="text-gray-400 hover:text-red-500">
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <form onSubmit={handleAddCategory} className="p-6 border-t border-gray-200 dark:border-gray-700 mt-auto">
                    <h3 className="font-semibold mb-2">Add New Category</h3>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={newCategoryName}
                            onChange={(e) => setNewCategoryName(e.target.value)}
                            placeholder="Category name"
                            className="flex-grow bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                        <select
                            value={newCategoryType}
                            onChange={(e) => setNewCategoryType(e.target.value as TransactionType)}
                            className="bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="expense">Expense</option>
                            <option value="income">Income</option>
                        </select>
                    </div>
                     <button type="submit" className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">Add Category</button>
                </form>
            </div>
        </div>
    );
};
