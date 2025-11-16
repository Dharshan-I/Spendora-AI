import React, { useState, useEffect } from 'react';
import { AIInsights } from '../types';
// Fix: Imported PencilIcon to be used for the budget editing button.
import { LightBulbIcon, PencilIcon } from './icons';

interface DashboardProps {
    insights: AIInsights;
    budget: number;
    setBudget: (budget: number) => void;
    spent: number;
    isLoading: boolean;
}

const InsightCard: React.FC<{ title: string; value: string | number; unit: string; }> = ({ title, value, unit }) => (
    <div className="bg-gray-100 dark:bg-gray-700/50 p-4 rounded-lg text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
            <span className="text-lg ml-1">{unit}</span>
        </p>
    </div>
);

const LoadingSkeleton: React.FC<{ className?: string }> = ({ className }) => (
    <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded-md ${className}`}></div>
);


export const Dashboard: React.FC<DashboardProps> = ({ insights, budget, setBudget, spent, isLoading }) => {
    const [editingBudget, setEditingBudget] = useState(false);
    const [newBudget, setNewBudget] = useState(budget.toString());
    const remaining = budget - spent;
    const progress = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;

    // Update newBudget when budget prop changes (but only if not currently editing)
    useEffect(() => {
        if (!editingBudget) {
            setNewBudget(budget.toString());
        }
    }, [budget, editingBudget]);

    const handleBudgetSave = (e: React.FormEvent) => {
        e.preventDefault();
        const numBudget = parseFloat(newBudget);
        if (!isNaN(numBudget) && numBudget > 0) {
            setBudget(numBudget);
            setEditingBudget(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6">
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">AI-Powered Insights</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {isLoading ? <LoadingSkeleton className="h-20" /> : <InsightCard title="7-Day Forecast" value={`₹${insights.forecast}`} unit="spend" />}
                    {isLoading ? <LoadingSkeleton className="h-20" /> : <InsightCard title="Budget Depletion" value={insights.depletionDays ?? '--'} unit="days left" />}
                </div>
                {isLoading ? (
                    <div className="space-y-3">
                        <LoadingSkeleton className="h-6 w-full" />
                        <LoadingSkeleton className="h-6 w-5/6" />
                        <LoadingSkeleton className="h-6 w-3/4" />
                    </div>
                ) : (
                    <div className="space-y-3">
                        {insights.patterns.length > 0 ? insights.patterns.map((pattern, index) => (
                            <div key={index} className="flex items-start space-x-3 text-sm text-gray-600 dark:text-gray-300">
                                <LightBulbIcon className="h-5 w-5 mt-0.5 text-yellow-500 flex-shrink-0" />
                                <p>{pattern}</p>
                            </div>
                        )) : <p className="text-center text-gray-500 text-sm">Add more transactions to unlock spending patterns!</p>}
                    </div>
                )}
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md p-6">
                 <div className="flex justify-between items-center mb-2">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Monthly Budget</h2>
                    {editingBudget ? (
                         <form onSubmit={handleBudgetSave} className="flex items-center gap-2">
                             <input type="number" value={newBudget} onChange={(e) => setNewBudget(e.target.value)} className="w-24 text-right bg-gray-100 dark:bg-gray-700 rounded-md p-1 border-gray-300 dark:border-gray-600" />
                             <button type="submit" className="text-sm text-blue-600 dark:text-blue-400 font-semibold">Save</button>
                             <button type="button" onClick={() => setEditingBudget(false)} className="text-sm text-gray-500">Cancel</button>
                         </form>
                    ) : (
                        <div className="flex items-center gap-2">
                             <p className="font-bold text-lg dark:text-white">₹{budget.toLocaleString('en-IN')}</p>
                            <button onClick={() => setEditingBudget(true)}><PencilIcon className="h-4 w-4 text-gray-500 hover:text-gray-800 dark:hover:text-white"/></button>
                        </div>
                    )}
                 </div>
                 <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 my-4">
                    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <div className="flex justify-between text-sm font-medium">
                    <span className="text-gray-600 dark:text-gray-300">Spent: ₹{spent.toLocaleString('en-IN')}</span>
                    <span className="text-gray-500 dark:text-gray-400">Remaining: ₹{remaining.toLocaleString('en-IN')}</span>
                </div>
            </div>
        </div>
    );
};