/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Category, Profile, Expense } from './types';

// Standard senior-friendly default categories
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'groceries',
    name: 'Groceries 🛒',
    icon: 'ShoppingCart',
    color: '#2E7D5B', // Calm green
    bgLight: '#E8F5E9',
  },
  {
    id: 'medicines',
    name: 'Medicines 💊',
    icon: 'Pills',
    color: '#E06A5C', // Soft coral
    bgLight: '#FFEBEE',
  },
  {
    id: 'bills',
    name: 'Bills 🧾',
    icon: 'Receipt',
    color: '#1565C0', // Royal blue
    bgLight: '#E3F2FD',
  },
  {
    id: 'family',
    name: 'Family 👪',
    icon: 'Users',
    color: '#8E24AA', // Purple
    bgLight: '#F3E5F5',
  },
  {
    id: 'travel',
    name: 'Travel 🚌',
    icon: 'Bus',
    color: '#E8A33D', // Warm amber
    bgLight: '#FFF8E1',
  },
  {
    id: 'other',
    name: 'Other ✨',
    icon: 'Sparkles',
    color: '#00ACC1', // Cyan
    bgLight: '#E0F7FA',
  }
];

// Master category list editable by users in Settings
export const getInitialCategories = (): Category[] => {
  const stored = localStorage.getItem('maabudget_categories');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed parsing categories, using defaults', e);
    }
  }
  return DEFAULT_CATEGORIES;
};

// Formatting helper for currency (₹) - Indian numbering format: e.g. ₹40,000
export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Formats a date to "Today", "Yesterday", or "Wednesday, 3 Jun"
export const formatHumanDate = (dateStr: string): string => {
  const d = new Date(dateStr);
  const today = new Date();
  
  // Normalize dates to midnights to compare safely
  const dZero = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const diffTime = todayZero.getTime() - dZero.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return 'Today 📅';
  } else if (diffDays === 1) {
    return 'Yesterday 🗓️';
  } else {
    return d.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short'
    });
  }
};

// Formats Year-Month string (e.g. "2026-06") into "June 2026"
export const formatMonthLabel = (yearMonth: string): string => {
  const [year, month] = yearMonth.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  });
};

// Standard greetings based on daytime
export const getGreetingMessage = (name: string): string => {
  const currentHour = new Date().getHours();
  let timeStr = 'Day';
  if (currentHour < 12) {
    timeStr = 'morning ☀️';
  } else if (currentHour < 17) {
    timeStr = 'afternoon 🥤';
  } else {
    timeStr = 'evening 🌅';
  }
  const cleanName = name.trim() ? name : 'Mom';
  return `Good ${timeStr}, ${cleanName}!`;
};

// Check if a new month has started to trigger budget reset
export const checkAndResetMonth = (
  expenses: Expense[],
  profile: Profile
): { needsReset: boolean; previousMonthKey?: string; previousMonthIncome?: number } => {
  const currentMonthKey = new Date().toISOString().substring(0, 7); // e.g. "2026-06"
  const lastActiveMonth = localStorage.getItem('maabudget_last_active_month');
  
  if (lastActiveMonth && lastActiveMonth !== currentMonthKey) {
    // A brand new month started! Let's report that it should flash a notification and archive
    localStorage.setItem('maabudget_last_active_month', currentMonthKey);
    return {
      needsReset: true,
      previousMonthKey: lastActiveMonth,
      previousMonthIncome: profile.monthlyIncome
    };
  }
  
  if (!lastActiveMonth) {
    localStorage.setItem('maabudget_last_active_month', currentMonthKey);
  }
  
  return { needsReset: false };
};
