/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home as HomeIcon, 
  History as HistoryIcon, 
  Settings as SettingsIcon, 
  Plus, 
  Sparkles,
  CalendarDays,
  X
} from 'lucide-react';
import { Profile, Expense, Category } from './types';
import { getInitialCategories, checkAndResetMonth, formatINR } from './utils';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import AddExpenseModal from './components/AddExpenseModal';
import HistoryList from './components/HistoryList';
import SettingsScreen from './components/SettingsScreen';

const PROFILE_LOCAL_KEY = 'maabudget_profile_v1';
const EXPENSES_LOCAL_KEY = 'maabudget_expenses_v1';
const CATEGORIES_LOCAL_KEY = 'maabudget_categories_v1';

export default function App() {
  // 1. Core Reactive States
  const [profile, setProfile] = useState<Profile>({
    name: 'Mom',
    monthlyIncome: 0,
    largeTextMode: false,
    theme: 'light',
    isOnboarded: false,
    alertThreshold: 80,
  });
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isStatesLoaded, setIsStatesLoaded] = useState(false);

  // UI Flow States
  const [currentTab, setCurrentTab] = useState<'home' | 'history' | 'settings'>('home');
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [toasts, setToasts] = useState<{ id: string; message: string; sub?: string }[]>([]);
  const [newMonthAlert, setNewMonthAlert] = useState<{ active: boolean; previousMonth?: string; previousIncome?: number }>({ active: false });

  // 2. Initial state hydration from local storage
  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem(PROFILE_LOCAL_KEY);
      const storedExpenses = localStorage.getItem(EXPENSES_LOCAL_KEY);
      const initialCats = getInitialCategories();

      if (storedProfile) {
        const parsed = JSON.parse(storedProfile);
        if (parsed.alertThreshold === undefined) {
          parsed.alertThreshold = 80;
        }
        setProfile(parsed);
      }
      if (storedExpenses) {
        setExpenses(JSON.parse(storedExpenses));
      }
      setCategories(initialCats);
    } catch (e) {
      console.error('Failed restoring localStorage details', e);
    } finally {
      setIsStatesLoaded(true);
    }
  }, []);

  // 3. Automated check for monthly cycle reset
  useEffect(() => {
    if (!isStatesLoaded || !profile.isOnboarded) return;

    const check = checkAndResetMonth(expenses, profile);
    if (check.needsReset) {
      // Show congrats / reset modal
      setNewMonthAlert({
        active: true,
        previousMonth: check.previousMonthKey,
        previousIncome: check.previousMonthIncome,
      });
      // Trigger a custom toast celebration
      addNotification('Welcome to a new Month! 🌸', 'We renewed your circular progress ring back to 100%!');
    }
  }, [isStatesLoaded, profile.isOnboarded]);

  // 4. State updates synced back to Local Storage
  const updateProfile = (updatedFields: Partial<Profile>) => {
    const updated = { ...profile, ...updatedFields };
    setProfile(updated);
    localStorage.setItem(PROFILE_LOCAL_KEY, JSON.stringify(updated));
    
    // Add visual change toast
    if (updatedFields.largeTextMode !== undefined) {
      addNotification(
        updatedFields.largeTextMode ? 'Large text active Aa 🔍' : 'Standard text active 🔍',
        updatedFields.largeTextMode ? 'Text grew by 20% for extreme comfort' : 'Theme letters reset back to standard'
      );
    }
    if (updatedFields.theme !== undefined) {
      addNotification(
        updatedFields.theme === 'dark' ? 'Soft evening mode 🌙' : 'Warm morning mode ☀️',
        'Visual theme updated instantly'
      );
    }
  };

  const addExpense = (amount: number, categoryId: string, note: string, date: string) => {
    const newEx: Expense = {
      id: 'ex_' + Date.now() + Math.random().toString(36).substring(2, 7),
      amount,
      categoryId,
      note,
      date,
      createdAt: new Date().toISOString(),
    };
    const updated = [newEx, ...expenses];
    setExpenses(updated);
    localStorage.setItem(EXPENSES_LOCAL_KEY, JSON.stringify(updated));

    // Warm Success Toast Notification
    const catName = categories.find(c => c.id === categoryId)?.name.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '') || 'Expense';
    addNotification('Saved ✓', `₹${amount.toLocaleString('en-IN')} added into ${catName}!`);
  };

  const deleteExpense = (id: string) => {
    const updated = expenses.filter(e => e.id !== id);
    setExpenses(updated);
    localStorage.setItem(EXPENSES_LOCAL_KEY, JSON.stringify(updated));
    addNotification('Removed ✓', 'Your transaction record was deleted successfully.');
  };

  const handleOnboardingComplete = (name: string, income: number) => {
    updateProfile({
      name,
      monthlyIncome: income,
      isOnboarded: true,
      alertThreshold: 80,
    });
    addNotification('Saved successfully! 🎉', `Welcome, ${name}! Your monthly budget of ${formatINR(income)} is set up.`);
  };

  // Housekeeping clears
  const startNewMonthManually = () => {
    // Keeps historical list but updates active tracking month
    const currentMonthKey = new Date().toISOString().substring(0, 7);
    localStorage.setItem('maabudget_last_active_month', currentMonthKey);
    addNotification('New month started manually 🆕', 'Budget rings are reset back to 100% safely.');
  };

  const resetAllData = () => {
    localStorage.clear();
    setProfile({
      name: 'Mom',
      monthlyIncome: 0,
      largeTextMode: false,
      theme: 'light',
      isOnboarded: false,
      alertThreshold: 80,
    });
    setExpenses([]);
    setCategories(getInitialCategories());
    setCurrentTab('home');
    addNotification('Factory reset complete ⚙️', 'MaaBudget has reset fresh.');
  };

  // Toast Utility
  const addNotification = (message: string, sub?: string) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, sub }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500); // 4.5 seconds display time for seniors to read comfortably
  };

  const removeNotification = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // 5. Senior Accessibility Variables Bumps
  const largeText = profile.largeTextMode;
  const isDark = profile.theme === 'dark';

  // Base background theme settings according to PRD
  const rootBgClass = isDark 
    ? 'bg-[#1C1B1A] text-stone-100 min-h-screen font-sans transition-colors duration-450' 
    : 'bg-[#FBF7F0] text-stone-900 min-h-screen font-sans transition-colors duration-450';

  const textClass = (base: string, large: string) => (largeText ? large : base);

  if (!isStatesLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FBF7F0] text-stone-600 font-mono text-sm font-bold">
        🌸 Starting MaaBudget...
      </div>
    );
  }

  // If monthly budget is not configured or User is not onboarded, show onboarding
  if (!profile.isOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} largeText={largeText} />;
  }

  return (
    <div className={rootBgClass}>
      {/* Visual wrapper limiting container sizing on ultra-wide screens */}
      <div className="max-w-md mx-auto flex flex-col justify-between min-h-screen relative shadow-lg bg-stone-50/10">
        
        {/* Top Floating App Bar (Humanized logo / branding) */}
        <header className="px-6 py-4 flex items-center justify-between border-b border-stone-200/40 bg-white/60 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🌸</span>
            <span className={`${textClass('text-lg font-black tracking-tight text-emerald-800', 'text-xl font-black tracking-tight text-emerald-950')}`}>
              MaaBudget
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {profile.largeTextMode && (
              <span className="px-2 py-0.5 text-[10px] uppercase font-bold bg-emerald-100 text-emerald-800 rounded-sm">
                Large Text
              </span>
            )}
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" title="Ready & Saved offline" />
          </div>
        </header>

        {/* Global Floating Toast Area */}
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[100] w-full max-w-xs px-4 pointer-events-none space-y-2">
          <AnimatePresence>
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="w-full bg-[#2E7D5B] text-white p-4.5 rounded-2xl shadow-xl flex items-start justify-between space-x-3 pointer-events-auto border border-emerald-500/30"
              >
                <div className="space-y-1">
                  <p className="font-extrabold text-sm flex items-center space-x-1.5">
                    <Sparkles className="w-4.5 h-4.5 text-amber-300" />
                    <span>{toast.message}</span>
                  </p>
                  {toast.sub && (
                    <p className="text-[11px] text-emerald-100/90 leading-normal font-semibold font-mono">
                      {toast.sub}
                    </p>
                  )}
                </div>
                <button
                  id={`toast-dismiss-${toast.id}`}
                  onClick={() => removeNotification(toast.id)}
                  className="text-emerald-100 hover:text-white p-0.5 rounded-md hover:bg-emerald-600/50 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Primary Screen viewport with soft spring fade layouts */}
        <main className="flex-1 p-6 overflow-y-auto">
          <AnimatePresence mode="wait">
            {currentTab === 'home' && (
              <motion.div
                key="home-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <Dashboard
                  profile={profile}
                  expenses={expenses}
                  categories={categories}
                  largeText={largeText}
                  onOpenAddExpense={() => setIsAddExpenseOpen(true)}
                />
              </motion.div>
            )}

            {currentTab === 'history' && (
              <motion.div
                key="history-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <HistoryList
                  expenses={expenses}
                  categories={categories}
                  largeText={largeText}
                  onDeleteExpense={deleteExpense}
                />
              </motion.div>
            )}

            {currentTab === 'settings' && (
              <motion.div
                key="settings-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <SettingsScreen
                  profile={profile}
                  categories={categories}
                  largeText={largeText}
                  onUpdateProfile={updateProfile}
                  onResetMonth={startNewMonthManually}
                  onResetApp={resetAllData}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Global Bottom-Third Action Zone & Mobile-Friendly Tab Bar */}
        <div className="sticky bottom-0 z-40 bg-white border-t border-stone-200/60 pb-safe-offset">
          
          {/* Floating plus action trigger (thumb zone, bottom-right of the container) */}
          <div className="absolute right-6 -top-18 z-40">
            <motion.button
              id="global-add-expense-fab"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={{ y: [0, -4, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              onClick={() => setIsAddExpenseOpen(true)}
              className="w-16 h-16 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xl active:shadow-md cursor-pointer hover:bg-amber-600 border-4 border-white transition-colors"
              title="Add a new expense"
            >
              <Plus className="w-8 h-8" strokeWidth={2.5} />
            </motion.button>
          </div>

          {/* Lower layout Tab Bar: spacious 3 permanent tabs */}
          <nav className="h-20 grid grid-cols-3 gap-1 bg-white/95 backdrop-blur-md px-2">
            
            <button
              id="navigation-tab-home"
              onClick={() => setCurrentTab('home')}
              className={`flex flex-col items-center justify-center space-y-1 transition-colors relative cursor-pointer
                ${currentTab === 'home' ? 'text-emerald-700 font-bold' : 'text-stone-400 hover:text-stone-600'}
              `}
            >
              <HomeIcon className="w-6 h-6" strokeWidth={currentTab === 'home' ? 2.5 : 2} />
              <span className={`${textClass('text-xs font-bold', 'text-sm font-extrabold')}`}>Home</span>
              {currentTab === 'home' && (
                <motion.span layoutId="tab-underline" className="absolute bottom-1 w-6 h-1 bg-emerald-700 rounded-full" />
              )}
            </button>

            <button
              id="navigation-tab-history"
              onClick={() => setCurrentTab('history')}
              className={`flex flex-col items-center justify-center space-y-1 transition-colors relative cursor-pointer
                ${currentTab === 'history' ? 'text-emerald-700 font-bold' : 'text-stone-400 hover:text-stone-600'}
              `}
            >
              <HistoryIcon className="w-6 h-6" strokeWidth={currentTab === 'history' ? 2.5 : 2} />
              <span className={`${textClass('text-xs font-bold', 'text-sm font-extrabold')}`}>History</span>
              {currentTab === 'history' && (
                <motion.span layoutId="tab-underline" className="absolute bottom-1 w-6 h-1 bg-emerald-700 rounded-full" />
              )}
            </button>

            <button
              id="navigation-tab-settings"
              onClick={() => setCurrentTab('settings')}
              className={`flex flex-col items-center justify-center space-y-1 transition-colors relative cursor-pointer
                ${currentTab === 'settings' ? 'text-emerald-700 font-bold' : 'text-stone-400 hover:text-stone-600'}
              `}
            >
              <SettingsIcon className="w-6 h-6" strokeWidth={currentTab === 'settings' ? 2.5 : 2} />
              <span className={`${textClass('text-xs font-bold', 'text-sm font-extrabold')}`}>Settings</span>
              {currentTab === 'settings' && (
                <motion.span layoutId="tab-underline" className="absolute bottom-1 w-6 h-1 bg-emerald-700 rounded-full" />
              )}
            </button>

          </nav>
        </div>

        {/* Slide up input sheets component */}
        <AddExpenseModal
          isOpen={isAddExpenseOpen}
          categories={categories}
          largeText={largeText}
          onClose={() => setIsAddExpenseOpen(false)}
          onAddExpense={addExpense}
        />

        {/* Automatic New Month Switch Celebratory Modal */}
        <AnimatePresence>
          {newMonthAlert.active && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-stone-900/40 backdrop-blur-xs">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="w-full max-w-sm bg-white rounded-[32px] p-6 shadow-2xl space-y-5 border border-stone-100 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center mx-auto border-2 border-emerald-100 animate-bounce">
                  <CalendarDays className="w-10 h-10 text-emerald-600" />
                </div>
                <div className="space-y-2">
                  <h3 className={`${textClass('text-xl font-extrabold text-stone-900', 'text-2xl font-black text-stone-950')}`}>
                    Happy New Month! 🌸
                  </h3>
                  <p className="text-stone-500 text-sm font-medium leading-relaxed">
                    A brand new month has begun! We have safely saved your last month's history and renewed your progress ring back to 100%. Keep up the magnificent work!
                  </p>
                </div>
                <button
                  id="celebration-dismiss-btn"
                  onClick={() => setNewMonthAlert({ active: false })}
                  className="w-full py-4 bg-emerald-600 font-extrabold text-white rounded-2xl flex items-center justify-center space-x-2 shadow-md hover:bg-emerald-700 transition"
                >
                  Let's Begin! 👍
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
