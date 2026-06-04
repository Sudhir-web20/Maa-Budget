/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'motion/react';
import { TrendingDown, TrendingUp, Wallet, ArrowRight, ShieldAlert, BadgeCheck } from 'lucide-react';
import { Expense, Category, Profile } from '../types';
import { formatINR, getGreetingMessage } from '../utils';
import * as Icons from 'lucide-react';

// Help helper for icons
export function CategoryIcon({ name, className = "w-6 h-6", size = 24, color }: { name: string; className?: string; size?: number; color?: string }) {
  const IconComponent = (Icons as any)[name];
  if (!IconComponent) {
    return <Icons.Sparkles className={className} size={size} color={color} />;
  }
  return <IconComponent className={className} size={size} color={color} />;
}

interface DashboardProps {
  profile: Profile;
  expenses: Expense[];
  categories: Category[];
  largeText: boolean;
  onOpenAddExpense: () => void;
}

export default function Dashboard({ profile, expenses, categories, largeText, onOpenAddExpense }: DashboardProps) {
  // Filter expenses for current month
  const currentMonthKey = new Date().toISOString().substring(0, 7); // YYYY-MM
  const currentMonthExpenses = expenses.filter(e => e.date.substring(0, 7) === currentMonthKey);

  // Compute total spent
  const totalSpent = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const remaining = Math.max(0, profile.monthlyIncome - totalSpent);
  
  // Ratios
  const spentRatio = profile.monthlyIncome > 0 ? totalSpent / profile.monthlyIncome : 0;
  const remainingRatio = Math.max(0, 1 - spentRatio);
  const remainingPercent = Math.round(remainingRatio * 100);

  const threshold = profile.alertThreshold ?? 80;
  const thresholdRatio = threshold / 100;

  // Pick color theme based on spending levels: Green -> Amber -> Warm Coral
  let mainColor = '#2E7D5B'; // calm green
  let mainBgColor = 'bg-emerald-50';
  let mainTextColor = 'text-emerald-800';
  let borderColor = 'border-emerald-200';
  let levelMsg = "You're doing great! Keep it up. 👍";

  if (spentRatio >= thresholdRatio) {
    mainColor = '#E06A5C'; // soft warning coral
    mainBgColor = 'bg-[#FFF3F1]';
    mainTextColor = 'text-[#C05043]';
    borderColor = 'border-[#FCD3CD]';
    levelMsg = `You're doing great! Just a reminder that you've used about ${Math.round(spentRatio * 100)}% of your monthly budget.`;
  } else if (spentRatio >= 0.5) {
    mainColor = '#E8A33D'; // amber
    mainBgColor = 'bg-amber-50/70';
    mainTextColor = 'text-amber-800';
    borderColor = 'border-amber-200';
    levelMsg = "You used half your budget. Doing fine! 🌟";
  }

  // Group spending by category
  const spendByCategory = categories.map(cat => {
    const total = currentMonthExpenses
      .filter(e => e.categoryId === cat.id)
      .reduce((sum, e) => sum + e.amount, 0);
    return {
      ...cat,
      total,
      percentOfIncome: profile.monthlyIncome > 0 ? (total / profile.monthlyIncome) * 100 : 0,
      percentOfSpent: totalSpent > 0 ? (total / totalSpent) * 100 : 0
    };
  }).filter(c => c.total > 0) // Only show categories with transactions standard
    .sort((a, b) => b.total - a.total);

  // SVG Circular progress details
  const radius = 80;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius; // ~502.65
  // Inverse percentage for ring fill (100% spent means remaining ring offset is full circumference)
  const strokeDashoffset = circumference - (remainingRatio * circumference);

  const textClass = (base: string, large: string) => (largeText ? large : base);

  return (
    <div className="flex flex-col space-y-6 pb-24 px-1">
      {/* Top Welcome Title Grid */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div className="space-y-1">
          <h1 className={`${textClass('text-xl font-bold text-stone-500', 'text-2xl font-bold text-stone-600')}`}>
            {getGreetingMessage(profile.name)}
          </h1>
          <p className={`${textClass('text-xs font-semibold text-stone-400 bg-stone-100 px-3 py-1 rounded-full inline-block', 'text-sm font-semibold text-stone-500 bg-stone-100 px-3 py-1 rounded-full inline-block')}`}>
            📅 Budget for {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
          </p>
        </div>
      </motion.div>

      {/* Hero Circular Progress Ring */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 15 }}
        className="flex flex-col items-center bg-white rounded-3xl p-6 border border-stone-100 shadow-md relative overflow-hidden"
      >
        {/* Subtle decorative background circles */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-stone-50 rounded-full" />
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-stone-50 rounded-full" />

        <div className="relative flex items-center justify-center w-52 h-52 my-3">
          {/* Background gray ring */}
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="104"
              cy="104"
              r={radius}
              className="text-stone-100"
              strokeWidth={strokeWidth}
              stroke="currentColor"
              fill="transparent"
            />
            {/* Animated foreground ring */}
            <motion.circle
              cx="104"
              cy="104"
              r={radius}
              strokeWidth={strokeWidth}
              stroke={mainColor}
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>

          {/* Central absolute metric text */}
          <div className="absolute flex flex-col items-center text-center px-4 w-40">
            <span className={`${textClass('text-xs font-bold text-stone-400 uppercase tracking-wider', 'text-sm font-bold text-stone-500 uppercase tracking-wider')}`}>
              Money Left
            </span>
            <span className={`${textClass('text-3xl font-extrabold text-stone-900', 'text-4xl font-extrabold text-stone-900')} leading-tight font-mono`}>
              {remainingPercent}%
            </span>
            <span 
              className={`${textClass('text-base font-bold truncate w-full', 'text-lg font-bold truncate w-full')}`}
              style={{ color: mainColor }}
            >
              {formatINR(remaining)}
            </span>
          </div>
        </div>

        {/* Motivational Banner */}
        <div className={`mt-3 w-full rounded-2xl py-3 px-4 ${mainBgColor} border ${borderColor} flex items-center space-x-3 text-center justify-center`}>
          {spentRatio >= thresholdRatio ? (
            <ShieldAlert className="w-5 h-5 text-[#E06A5C] flex-shrink-0" />
          ) : spentRatio >= 0.5 ? (
            <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0" />
          ) : (
            <BadgeCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          )}
          <p className={`${textClass('text-sm font-bold text-stone-800', 'text-base font-bold text-stone-950')} leading-snug`}>
            {levelMsg}
          </p>
        </div>
      </motion.div>

      {/* Income & Spent mini cards structure */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex flex-col justify-between min-h-[96px]">
          <span className="text-stone-400 text-xs font-semibold block mb-1">Monthly Income</span>
          <div className="flex items-center space-x-1 text-emerald-700 font-bold mb-1">
            <TrendingUp className="w-4 h-4" />
            <span className={`${textClass('text-sm font-extrabold', 'text-base font-bold')} font-mono`}>IN</span>
          </div>
          <span className={`${textClass('text-sm font-bold text-stone-800', 'text-base font-extrabold text-stone-900')} font-mono block`}>
            {formatINR(profile.monthlyIncome)}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex flex-col justify-between min-h-[96px]">
          <span className="text-stone-400 text-xs font-semibold block mb-1">Total Spent</span>
          <div className="flex items-center space-x-1 text-amber-600 font-bold mb-1">
            <TrendingDown className="w-4 h-4" />
            <span className={`${textClass('text-sm font-extrabold', 'text-base font-bold')} font-mono`}>OUT</span>
          </div>
          <span className={`${textClass('text-sm font-bold text-stone-800', 'text-base font-extrabold text-stone-900')} font-mono block`}>
            {formatINR(totalSpent)}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm flex flex-col justify-between min-h-[96px]">
          <span className="text-stone-400 text-xs font-semibold block mb-1">Remaining Safe</span>
          <div className="flex items-center space-x-1 text-emerald-600 font-bold mb-1">
            <Wallet className="w-4 h-4" />
            <span className={`${textClass('text-sm font-extrabold', 'text-base font-bold')} font-mono`}>SAFE</span>
          </div>
          <span className={`${textClass('text-sm font-bold text-stone-800', 'text-base font-extrabold text-stone-900')} font-mono block`}>
            {formatINR(remaining)}
          </span>
        </div>
      </div>

      {/* Category Spending Details Section */}
      <div className="bg-white p-5 rounded-3xl border border-stone-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h3 className={`${textClass('text-lg font-extrabold text-stone-800', 'text-xl font-extrabold text-stone-900')}`}>
            Where you spent money 📊
          </h3>
          <span className="text-stone-400 text-xs font-semibold font-mono">
            {spendByCategory.length} active
          </span>
        </div>

        {spendByCategory.length === 0 ? (
          <div className="py-6 text-center text-stone-400 space-y-2">
            <p className={`${textClass('text-base', 'text-lg')} font-medium`}>No expenses recorded yet.</p>
            <p className="text-xs">Tap the big orange "+" button below to log your first expense!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {spendByCategory.map((item) => (
              <div key={item.id} className="space-y-1">
                {/* Text Description Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                      style={{ backgroundColor: item.bgLight }}
                    >
                      <CategoryIcon name={item.icon} size={15} color={item.color} />
                    </span>
                    <span className={`${textClass('text-sm font-bold text-stone-700', 'text-base font-bold text-stone-800')}`}>
                      {item.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className={`${textClass('text-sm font-extrabold text-stone-800', 'text-base font-extrabold text-stone-900')} font-mono`}>
                      {formatINR(item.total)}
                    </span>
                    <span className="text-[10px] text-stone-400 font-semibold font-mono ml-1">
                      ({Math.round(item.percentOfSpent)}%)
                    </span>
                  </div>
                </div>

                {/* Progress bar representer */}
                <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, item.percentOfIncome)}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
