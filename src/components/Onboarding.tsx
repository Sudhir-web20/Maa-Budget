/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { IndianRupee, ArrowRight, Check, Coins, CornerDownLeft, Sparkles } from 'lucide-react';
import { formatINR } from '../utils';

interface OnboardingProps {
  onComplete: (name: string, income: number) => void;
  largeText: boolean;
}

export default function Onboarding({ onComplete, largeText }: OnboardingProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [incomeStr, setIncomeStr] = useState('');

  const handleKeyPress = (num: string) => {
    if (num === 'back') {
      setIncomeStr((prev) => prev.slice(0, -1));
    } else if (num === 'clear') {
      setIncomeStr('');
    } else {
      // Prevent excessively large income values
      if (incomeStr.length >= 7) return;
      // Prevent leading zeros unless it's just '0'
      if (incomeStr === '0' && num !== '.') {
        setIncomeStr(num);
      } else {
        setIncomeStr((prev) => prev + num);
      }
    }
  };

  const handleSave = () => {
    const finalIncome = parseFloat(incomeStr) || 0;
    if (finalIncome <= 0) return;
    const finalName = name.trim() ? name : 'Mom';
    onComplete(finalName, finalIncome);
  };

  const textClass = (base: string, large: string) => (largeText ? large : base);

  return (
    <div className="flex flex-col min-h-screen justify-between p-6 max-w-md mx-auto bg-amber-50/40 text-stone-900 transition-colors duration-300">
      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col justify-between py-12"
          >
            {/* Soft, calm illustration / icon */}
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8">
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="w-40 h-40 rounded-full bg-emerald-50 flex items-center justify-center border-2 border-emerald-100 shadow-sm"
              >
                <div className="w-32 h-32 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Coins className="w-16 h-16 text-emerald-700" strokeWidth={1.5} />
                </div>
              </motion.div>

              <div className="space-y-4">
                <span className="text-emerald-700 font-semibold uppercase tracking-wider text-sm px-3 py-1 bg-emerald-100/50 rounded-full">
                  MaaBudget App
                </span>
                <h1 className={`${textClass('text-3xl font-extrabold', 'text-4xl font-extrabold')} text-stone-900 tracking-tight leading-tight`}>
                  Welcome, Mom! ❤️
                </h1>
                <p className={`${textClass('text-lg text-stone-600', 'text-xl text-stone-700')} max-w-xs mx-auto leading-relaxed`}>
                  Let's track your money simply and safely, with zero confusion.
                </p>
              </div>

              {/* Name entry field for a touching personal greeting */}
              <div className="w-full max-w-xs space-y-2 mt-4 text-left">
                <label className={`block font-semibold text-stone-600 ${textClass('text-sm', 'text-base')}`}>
                  What's your name? (Optional)
                </label>
                <input
                  id="onboarding-name-input"
                  type="text"
                  placeholder="e.g. Mom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full bg-white border border-stone-200 rounded-2xl flex items-center px-4 py-3 text-stone-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium ${textClass('text-lg', 'text-xl')}`}
                />
              </div>
            </div>

            <div className="pt-6">
              <motion.button
                id="onboarding-start-btn"
                onClick={() => setStep(2)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-5 rounded-2xl bg-amber-500 hover:bg-amber-600 font-extrabold text-white flex items-center justify-center space-x-3 shadow-md active:shadow-sm h-[64px] ${textClass('text-xl', 'text-2xl')}`}
              >
                <span>Let's start</span>
                <ArrowRight className="w-6 h-6" />
              </motion.button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="income-setup"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col justify-between"
          >
            <div className="pt-4 space-y-4">
              <span className="text-amber-700 font-semibold text-sm">Step 2 of 2</span>
              <h2 className={`${textClass('text-2xl font-bold', 'text-3xl font-bold')} text-stone-900 leading-snug`}>
                How much money do you receive each month?
              </h2>
              <p className={`${textClass('text-base text-stone-600', 'text-lg text-stone-700')} leading-relaxed`}>
                This is your pension, salary, or any money you spend from.
              </p>

              {/* Large visually impressive Rupee representation */}
              <div className="w-full bg-white rounded-3xl p-6 border border-stone-100 shadow-lg flex flex-col items-center justify-center min-h-[110px]">
                <div className="flex items-center space-x-2 text-emerald-700">
                  <span className="text-4xl font-extrabold text-stone-400">₹</span>
                  <span className={`${textClass('text-4xl font-extrabold', 'text-5xl font-extrabold')} font-mono tracking-wide`}>
                    {incomeStr ? parseInt(incomeStr).toLocaleString('en-IN') : '0'}
                  </span>
                </div>
                {incomeStr && (
                  <p className="text-xs text-stone-500 font-mono mt-1">
                    ({formatINR(parseFloat(incomeStr))})
                  </p>
                )}
              </div>
            </div>

            {/* Custom Large Custom Keyboard for Seniors */}
            <div className="my-6 grid grid-cols-3 gap-3">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', '⌫'].map((key) => {
                const isSpecial = key === 'Clear' || key === '⌫';
                return (
                  <motion.button
                    key={key}
                    id={`income-keypad-${key}`}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      if (key === 'Clear') handleKeyPress('clear');
                      else if (key === '⌫') handleKeyPress('back');
                      else handleKeyPress(key);
                    }}
                    className={`h-[68px] rounded-2xl flex items-center justify-center font-bold text-stone-800 border bg-white border-stone-200 shadow-sm
                      ${isSpecial ? 'bg-stone-50/80 text-stone-600 border-stone-300' : 'hover:bg-stone-50'}
                      ${textClass('text-xl', 'text-2xl')}
                    `}
                  >
                    {key}
                  </motion.button>
                );
              })}
            </div>

            <div className="pb-2">
              <motion.button
                id="income-save-btn"
                onClick={handleSave}
                disabled={parseFloat(incomeStr || '0') <= 0}
                whileHover={{ scale: parseFloat(incomeStr || '0') > 0 ? 1.02 : 1 }}
                whileTap={{ scale: parseFloat(incomeStr || '0') > 0 ? 0.98 : 1 }}
                className={`w-full py-5 rounded-2xl font-extrabold flex items-center justify-center space-x-3 transition-colors shadow-md h-[64px]
                  ${parseFloat(incomeStr || '0') > 0 
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer' 
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed shadow-none'
                  }
                  ${textClass('text-xl', 'text-2xl')}
                `}
              >
                <span>Save Income</span>
                <Check className="w-6 h-6" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
