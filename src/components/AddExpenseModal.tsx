/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowLeft, Check, Calendar, Notebook, ChevronRight } from 'lucide-react';
import { Category } from '../types';
import { formatINR } from '../utils';
import { CategoryIcon } from './Dashboard';

interface AddExpenseModalProps {
  categories: Category[];
  isOpen: boolean;
  onClose: () => void;
  onAddExpense: (amount: number, categoryId: string, note: string, date: string) => void;
  largeText: boolean;
}

export default function AddExpenseModal({
  categories,
  isOpen,
  onClose,
  onAddExpense,
  largeText,
}: AddExpenseModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [amountStr, setAmountStr] = useState('');
  const [note, setNote] = useState('');
  // Default to today's date in local time YYYY-MM-DD
  const [date, setDate] = useState(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    setStep(2);
  };

  const handleKeyPress = (num: string) => {
    if (num === 'back') {
      setAmountStr((prev) => prev.slice(0, -1));
    } else if (num === 'clear') {
      setAmountStr('');
    } else {
      if (amountStr.length >= 6) return; // Prevent excessively large expenses
      if (amountStr === '0' && num !== '.') {
        setAmountStr(num);
      } else {
        setAmountStr((prev) => prev + num);
      }
    }
  };

  const handleSave = () => {
    const finalAmount = parseFloat(amountStr) || 0;
    if (finalAmount <= 0 || !selectedCategory) return;
    
    onAddExpense(finalAmount, selectedCategory.id, note, date);
    
    // Reset modal state
    setStep(1);
    setSelectedCategory(null);
    setAmountStr('');
    setNote('');
    onClose();
  };

  const textClass = (base: string, large: string) => (largeText ? large : base);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 backdrop-blur-xs">
        {/* Backdrop clickable Area to dismiss */}
        <div className="absolute inset-0" onClick={onClose} />

        {/* Modal Sheet panel */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 220 }}
          className="relative w-full max-w-md bg-stone-50 rounded-t-[32px] shadow-2xl overflow-hidden border-t border-stone-200/50 flex flex-col max-h-[88vh]"
        >
          {/* Accent colored top visual handle bar */}
          <div className="mx-auto my-3 w-12 h-1.5 rounded-full bg-stone-300" />

          {/* Modal Header details */}
          <div className="px-6 pb-2 flex items-center justify-between border-b border-stone-100">
            {step === 2 && (
              <button
                id="expense-back-step-btn"
                onClick={() => setStep(1)}
                className="p-2 -ml-2 rounded-full hover:bg-stone-100 text-stone-500"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
            )}
            <h2 className={`${textClass('text-lg font-extrabold', 'text-xl font-extrabold')} text-stone-900 flex-1 ${step === 2 ? 'pl-2' : ''}`}>
              {step === 1 ? 'Step 1: Pick Category 🛒' : `Step 2: Enter Amount (for ${selectedCategory?.name})`}
            </h2>
            <button
              id="expense-close-modal-btn"
              onClick={onClose}
              className="p-2 -mr-2 rounded-full hover:bg-stone-100 text-stone-500"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Modal Body Container */}
          <div className="p-6 overflow-y-auto flex-1">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="cat-select"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <p className={`${textClass('text-sm font-semibold text-stone-500', 'text-base font-semibold text-stone-600')} text-center pb-2`}>
                    Where did you spend money? Tap one below:
                  </p>
                  
                  {/* Category Grid: Big 56px+ tap targets */}
                  <div className="grid grid-cols-2 gap-4">
                    {categories.map((cat) => (
                      <motion.button
                        key={cat.id}
                        id={`category-select-${cat.id}`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleCategorySelect(cat)}
                        className="p-5 rounded-2xl border border-stone-200/60 bg-white shadow-sm flex flex-col items-center justify-center text-center space-y-3 cursor-pointer min-h-[110px]"
                      >
                        <span
                          className="w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-xs"
                          style={{ backgroundColor: cat.bgLight }}
                        >
                          <CategoryIcon name={cat.icon} size={28} color={cat.color} />
                        </span>
                        <span className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-950')}`}>
                          {cat.name}
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="amount-enter"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col space-y-4"
                >
                  {/* Interactive Big Value View */}
                  <div className="bg-white rounded-3xl p-5 border border-stone-150 shadow-md flex flex-col items-center justify-center min-h-[96px]">
                    <div className="flex items-center space-x-1.5 text-amber-600">
                      <span className="text-3xl font-extrabold text-stone-400">₹</span>
                      <span className={`${textClass('text-4xl font-black', 'text-5xl font-black')} font-mono tracking-wide`}>
                        {amountStr ? parseInt(amountStr).toLocaleString('en-IN') : '0'}
                      </span>
                    </div>
                    {amountStr && (
                      <p className="text-[11px] text-stone-400 font-mono mt-1">
                        ({formatINR(parseFloat(amountStr))})
                      </p>
                    )}
                  </div>

                  {/* Optional Note Card + Date Box inside flexible rows */}
                  <div className="bg-white rounded-2xl p-4 border border-stone-100 shadow-xs space-y-3">
                    <div className="flex items-center space-x-3">
                      <Notebook className="w-5 h-5 text-stone-400 flex-shrink-0" />
                      <input
                        id="expense-note-input"
                        type="text"
                        placeholder="Add a small note (e.g. Apples 🍎)"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className={`w-full bg-transparent border-none text-stone-800 focus:outline-none focus:ring-0 ${textClass('text-sm font-medium', 'text-base font-semibold')}`}
                      />
                    </div>
                    <div className="h-px bg-stone-100" />
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-stone-400 flex-shrink-0" />
                      <input
                        id="expense-date-input"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className={`bg-transparent border-none text-stone-700 font-semibold focus:outline-none focus:ring-0 ${textClass('text-sm', 'text-base')}`}
                      />
                    </div>
                  </div>

                  {/* Big Number Keys Pad */}
                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', '⌫'].map((key) => {
                      const isSpecial = key === 'Clear' || key === '⌫';
                      return (
                        <motion.button
                          key={key}
                          id={`amount-key-${key}`}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => {
                            if (key === 'Clear') handleKeyPress('clear');
                            else if (key === '⌫') handleKeyPress('back');
                            else handleKeyPress(key);
                          }}
                          className={`h-14 rounded-xl flex items-center justify-center font-bold text-stone-800 border bg-white border-stone-200 shadow-xs
                            ${isSpecial ? 'bg-stone-50/80 text-stone-500 font-semibold border-stone-350' : 'hover:bg-stone-50'}
                            ${textClass('text-lg', 'text-xl')}
                          `}
                        >
                          {key}
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Huge add expense primary CTA */}
                  <div className="pt-2">
                    <motion.button
                      id="save-expense-sumbit-btn"
                      onClick={handleSave}
                      disabled={parseFloat(amountStr || '0') <= 0}
                      whileHover={{ scale: parseFloat(amountStr || '0') > 0 ? 1.01 : 1 }}
                      whileTap={{ scale: parseFloat(amountStr || '0') > 0 ? 0.99 : 1 }}
                      className={`w-full py-4.5 rounded-2xl font-extrabold flex items-center justify-center space-x-3 transition-colors shadow-md h-[60px]
                        ${parseFloat(amountStr || '0') > 0
                          ? 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer'
                          : 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                        }
                        ${textClass('text-lg', 'text-xl')}
                      `}
                    >
                      <span>Add Expense</span>
                      <Check className="w-5 h-5" />
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
