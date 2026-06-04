/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Calendar, FileText, ChevronDown, Check, X, AlertCircle } from 'lucide-react';
import { Expense, Category } from '../types';
import { formatINR, formatHumanDate, formatMonthLabel } from '../utils';
import { CategoryIcon } from './Dashboard';

interface HistoryListProps {
  expenses: Expense[];
  categories: Category[];
  largeText: boolean;
  onDeleteExpense: (id: string) => void;
}

export default function HistoryList({
  expenses,
  categories,
  largeText,
  onDeleteExpense,
}: HistoryListProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    // Defaults to current month Year-Month: e.g. "2026-06"
    return new Date().toISOString().substring(0, 7);
  });
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);

  // Group unique months represented in the expenses data so Mom can select back months
  const monthsList = Array.from(
    new Set([
      new Date().toISOString().substring(0, 7), // Always ensure current month is listable
      ...expenses.map((e) => e.date.substring(0, 7)),
    ])
  ).sort((a, b) => b.localeCompare(a)); // Newest months first

  // Filter expenses strictly by selectedMonth
  const filteredExpenses = expenses
    .filter((e) => e.date.substring(0, 7) === selectedMonth)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)); // Newest first

  // Group expenses by standard humanized date format
  const groupedExpenses: { [key: string]: Expense[] } = {};
  filteredExpenses.forEach((exp) => {
    const formattedDate = formatHumanDate(exp.date);
    if (!groupedExpenses[formattedDate]) {
      groupedExpenses[formattedDate] = [];
    }
    groupedExpenses[formattedDate].push(exp);
  });

  const handleDeleteConfirm = () => {
    if (expenseToDelete) {
      onDeleteExpense(expenseToDelete.id);
      setExpenseToDelete(null);
    }
  };

  const textClass = (base: string, large: string) => (largeText ? large : base);

  return (
    <div className="flex flex-col space-y-6 pb-24">
      {/* Month dropdown selector header */}
      <div className="flex items-center justify-between pb-2 border-b border-stone-100">
        <h2 className={`${textClass('text-xl font-extrabold text-stone-800', 'text-2xl font-extrabold text-stone-900')}`}>
          Spending History 📜
        </h2>
        
        {/* Simple Large Month Picker for elderly usability */}
        <div className="relative">
          <select
            id="history-month-dropdown"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className={`appearance-none bg-white border border-stone-200 rounded-2xl pl-4 pr-10 py-2.5 font-bold text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm cursor-pointer pr-8 ${textClass('text-sm', 'text-base')}`}
          >
            {monthsList.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>
          <ChevronDown className="w-5 h-5 text-stone-500 absolute right-3.5 top-3.5 pointer-events-none" />
        </div>
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm text-center py-12 space-y-4">
          <p className="text-4xl text-center">📜</p>
          <h3 className={`${textClass('text-lg font-bold text-stone-600', 'text-xl font-bold text-stone-700')}`}>
            No expenses found
          </h3>
          <p className={`${textClass('text-xs text-stone-400', 'text-sm text-stone-500')} leading-relaxed max-w-xs mx-auto`}>
            There are no expenses logged for the month of {formatMonthLabel(selectedMonth)}.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.keys(groupedExpenses).map((dateGroup) => (
            <div key={dateGroup} className="space-y-3">
              {/* Day title separator */}
              <h3 className={`${textClass('text-sm font-bold text-emerald-800 bg-emerald-50/75 px-3 py-1 rounded-full inline-block', 'text-base font-bold text-emerald-900 bg-emerald-50/75 px-3 py-1 rounded-full inline-block')} shadow-xs`}>
                {dateGroup}
              </h3>

              {/* Transactions in grouped list */}
              <div className="space-y-3">
                {groupedExpenses[dateGroup].map((exp) => {
                  const cat = categories.find((c) => c.id === exp.categoryId);
                  return (
                    <motion.div
                      key={exp.id}
                      id={`expense-row-${exp.id}`}
                      layout
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => setExpenseToDelete(exp)}
                      className="bg-white p-4.5 rounded-2xl border border-stone-200/50 hover:bg-stone-50/50 shadow-xs flex items-center justify-between cursor-pointer space-x-3"
                    >
                      {/* Left Category Icon and details */}
                      <div className="flex items-center space-x-3.5 min-w-0 flex-1">
                        <span
                          className="w-12 h-12 rounded-full flex items-center justify-center font-bold shadow-xs flex-shrink-0"
                          style={{
                            backgroundColor: cat?.bgLight || '#F5F5F5',
                          }}
                        >
                          <CategoryIcon
                            name={cat?.icon || 'Sparkles'}
                            size={22}
                            color={cat?.color || '#9E9E9E'}
                          />
                        </span>
                        <div className="min-w-0">
                          <p className={`${textClass('text-base font-bold text-stone-800', 'text-lg font-extrabold text-stone-900')} truncate`}>
                            {exp.note ? exp.note : cat?.name.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '') || 'Expense'}
                          </p>
                          {exp.note && (
                            <p className="text-xs text-stone-400 font-semibold truncate flex items-center space-x-1 mt-0.5">
                              <span className="inline-block px-1.5 py-0.5 bg-stone-100 rounded-sm mr-1 font-bold text-[10px]">
                                {cat?.name.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '') || 'Other'}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right Amount details and trash button */}
                      <div className="flex items-center space-x-3">
                        <span className={`${textClass('text-base font-extrabold text-stone-900', 'text-lg font-black text-stone-950')} font-mono`}>
                          {formatINR(exp.amount)}
                        </span>
                        <div className="p-1.5 rounded-full hover:bg-rose-50 text-stone-400 hover:text-rose-600 transition-colors">
                          <Trash2 className="w-5 h-5 flex-shrink-0" />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Accidental Delete Dialog confirmation */}
      <AnimatePresence>
        {expenseToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-stone-900/45 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.93 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.93 }}
              className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-stone-150 space-y-5"
            >
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-rose-50 rounded-full text-rose-500">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className={`${textClass('text-lg font-extrabold text-stone-900', 'text-xl font-extrabold text-stone-900')}`}>
                    Delete this expense?
                  </h3>
                  <p className="text-stone-500 text-sm font-medium leading-relaxed">
                    This will remove the expense of {formatINR(expenseToDelete.amount)} for {expenseToDelete.note || 'items'}.
                  </p>
                </div>
              </div>

              {/* Yes / No CTAs */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  id="delete-cancel-btn"
                  onClick={() => setExpenseToDelete(null)}
                  className="py-3 rounded-2xl bg-stone-100 hover:bg-stone-200/80 font-bold text-stone-700 flex items-center justify-center space-x-2 transition-colors min-h-[48px]"
                >
                  <X className="w-5 h-5" />
                  <span>No, Keep it</span>
                </button>
                <button
                  id="delete-confirm-btn"
                  onClick={handleDeleteConfirm}
                  className="py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 font-extrabold text-white flex items-center justify-center space-x-2 shadow-sm transition-colors min-h-[48px]"
                >
                  <Trash2 className="w-5 h-5" />
                  <span>Yes, Delete</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
