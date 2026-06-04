/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Profile {
  name: string;
  monthlyIncome: number;
  largeTextMode: boolean;
  theme: 'light' | 'dark';
  isOnboarded: boolean;
  alertThreshold: number; // threshold percentage, e.g., 75, 80
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon name or emoji representation
  color: string; // Tailwind color class or hex string
  bgLight: string; // Warm pastel background for Category
}

export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  note?: string;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO string
}

export interface MonthSummary {
  monthYear: string; // YYYY-MM
  income: number;
  totalSpent: number;
  remaining: number;
}
