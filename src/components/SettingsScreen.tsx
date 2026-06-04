/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Coins, 
  Type, 
  SunMoon, 
  RotateCcw, 
  Check, 
  ArrowRightLeft, 
  AlertCircle, 
  Heart,
  Grid,
  Info,
  Bell
} from 'lucide-react';
import { Profile, Category } from '../types';
import { formatINR } from '../utils';

interface SettingsProps {
  profile: Profile;
  categories: Category[];
  largeText: boolean;
  onUpdateProfile: (updated: Partial<Profile>) => void;
  onResetMonth: () => void;
  onResetApp: () => void;
}

export default function SettingsScreen({
  profile,
  categories,
  largeText,
  onUpdateProfile,
  onResetMonth,
  onResetApp,
}: SettingsProps) {
  const [editingIncome, setEditingIncome] = useState(false);
  const [newIncomeStr, setNewIncomeStr] = useState(profile.monthlyIncome.toString());
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(profile.name);
  const [showMonthResetConfirm, setShowMonthResetConfirm] = useState(false);
  const [showAppResetConfirm, setShowAppResetConfirm] = useState(false);

  const keyPadInput = (num: string) => {
    if (num === 'back') {
      setNewIncomeStr((prev) => prev.slice(0, -1));
    } else if (num === 'clear') {
      setNewIncomeStr('');
    } else {
      if (newIncomeStr.length >= 7) return;
      if (newIncomeStr === '0') {
        setNewIncomeStr(num);
      } else {
        setNewIncomeStr((prev) => prev + num);
      }
    }
  };

  const saveIncomeChange = () => {
    const val = parseFloat(newIncomeStr) || 0;
    if (val > 0) {
      onUpdateProfile({ monthlyIncome: val });
      setEditingIncome(false);
    }
  };

  const saveNameChange = () => {
    onUpdateProfile({ name: newName.trim() ? newName.trim() : 'Mom' });
    setEditingName(false);
  };

  const textClass = (base: string, large: string) => (largeText ? large : base);

  return (
    <div className="flex flex-col space-y-6 pb-28">
      <h2 className={`${textClass('text-xl font-extrabold text-stone-800', 'text-2xl font-extrabold text-stone-900')} pb-2 border-b border-stone-100`}>
        App Settings ⚙️
      </h2>

      {/* Profile Section: Name and Income */}
      <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm space-y-5">
        <h3 className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-900')} flex items-center space-x-2`}>
          <User className="w-5 h-5 text-emerald-600" />
          <span>Personal Information</span>
        </h3>

        {/* Change Name Option */}
        <div className="space-y-2">
          <div className="flex justify-between items-center bg-stone-50/60 p-4 rounded-xl border border-stone-100">
            <div>
              <span className="text-xs text-stone-400 font-bold block">YOUR NAME</span>
              {editingName ? (
                <input
                  id="settings-name-input-edit"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className={`bg-white border border-stone-200 px-3 py-1.5 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold ${textClass('text-sm', 'text-base')}`}
                />
              ) : (
                <span className={`${textClass('text-base font-extrabold text-stone-700', 'text-lg font-extrabold text-stone-800')}`}>
                  {profile.name}
                </span>
              )}
            </div>
            {editingName ? (
              <button
                id="settings-name-save-btn"
                onClick={saveNameChange}
                className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs hover:bg-emerald-700 transition"
              >
                Save
              </button>
            ) : (
              <button
                id="settings-name-edit-toggle-btn"
                onClick={() => setEditingName(true)}
                className="px-4 py-2 bg-stone-100 text-stone-700 rounded-xl text-xs font-bold hover:bg-stone-200 transition"
              >
                Change
              </button>
            )}
          </div>
        </div>

        {/* Change Income Option */}
        <div className="space-y-2">
          <div className="flex justify-between items-center bg-stone-50/60 p-4 rounded-xl border border-stone-100">
            <div>
              <span className="text-xs text-stone-400 font-bold block">MONTHLY BUDGET</span>
              <span className={`${textClass('text-lg font-black text-stone-800', 'text-xl font-bold text-stone-900')} font-mono`}>
                {formatINR(profile.monthlyIncome)}
              </span>
            </div>
            <button
              id="settings-income-edit-toggle-btn"
              onClick={() => {
                setNewIncomeStr(profile.monthlyIncome.toString());
                setEditingIncome(true);
              }}
              className="px-4 py-2 bg-stone-100 text-stone-700 rounded-xl text-xs font-bold hover:bg-stone-200 transition"
            >
              Change
            </button>
          </div>
        </div>
      </div>

      {/* Alert Settings Box */}
      <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm space-y-4">
        <h3 className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-900')} flex items-center space-x-2`}>
          <Bell className="w-5 h-5 text-[#E06A5C]" />
          <span>Budget Alert Settings 🔔</span>
        </h3>

        <div className="space-y-4 p-1">
          <div className="flex justify-between items-center">
            <span className={`${textClass('text-sm font-bold text-stone-700', 'text-base font-bold text-stone-800')}`}>
              Alert Threshold Percentage
            </span>
            <span className="text-sm font-black font-mono text-[#E06A5C] bg-[#FFF3F1] px-3 py-1 rounded-full border border-[#FCD3CD]">
              {profile.alertThreshold ?? 80}%
            </span>
          </div>
          
          <p className="text-xs text-stone-400 font-semibold leading-relaxed">
            Choose the percentage of monthly income spent that will trigger your supportive alert message on the home feed.
          </p>

          <div className="flex items-center space-x-4">
            <input
              id="settings-threshold-slider"
              type="range"
              min="50"
              max="95"
              step="5"
              value={profile.alertThreshold ?? 80}
              onChange={(e) => onUpdateProfile({ alertThreshold: parseInt(e.target.value) })}
              className="w-full h-2 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-[#E06A5C]"
            />
          </div>

          <div className="flex justify-between text-[10px] text-stone-400 font-bold font-mono px-1">
            <span>50% (Very Safe)</span>
            <span>75%</span>
            <span>80%</span>
            <span>95% (Extreme Limit)</span>
          </div>
        </div>
      </div>

      {/* Display & Layout Controls Box */}
      <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm space-y-4">
        <h3 className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-900')} flex items-center space-x-2`}>
          <SunMoon className="w-5 h-5 text-amber-500" />
          <span>Display Settings</span>
        </h3>

        {/* Huge-Text layout configuration */}
        <div className="flex items-center justify-between p-2">
          <div className="space-y-1">
            <span className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-900')} flex items-center space-x-2`}>
              <Type className="w-4 h-4 text-emerald-600" />
              <span>Large Text Mode</span>
            </span>
            <p className="text-xs text-stone-400 font-semibold leading-relaxed">
              Increases all letters and key numbers by 20% for perfect readability.
            </p>
          </div>
          <button
            id="settings-large-text-toggle"
            onClick={() => onUpdateProfile({ largeTextMode: !profile.largeTextMode })}
            className={`w-14 h-8 rounded-full transition-colors relative flex items-center p-1 cursor-pointer ${
              profile.largeTextMode ? 'bg-emerald-600' : 'bg-stone-200'
            }`}
          >
            <span
              className={`w-6 h-6 bg-white rounded-full transition-transform shadow-xs ${
                profile.largeTextMode ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="h-px bg-stone-100" />

        {/* Mode Warm/Dark background configuration */}
        <div className="flex items-center justify-between p-2">
          <div className="space-y-1">
            <span className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-900')}`}>
              Soft Dark Theme
            </span>
            <p className="text-xs text-stone-400 font-semibold leading-relaxed">
              Provides extra eye comfort in the evening or bedroom lighting.
            </p>
          </div>
          <button
            id="settings-dark-theme-toggle"
            onClick={() => onUpdateProfile({ theme: profile.theme === 'light' ? 'dark' : 'light' })}
            className={`w-14 h-8 rounded-full transition-colors relative flex items-center p-1 cursor-pointer ${
              profile.theme === 'dark' ? 'bg-emerald-600' : 'bg-stone-200'
            }`}
          >
            <span
              className={`w-6 h-6 bg-white rounded-full transition-transform shadow-xs ${
                profile.theme === 'dark' ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Category List Preview only (since it's prefilled, we show how friendly she is) */}
      <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm space-y-3">
        <h3 className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-900')} flex items-center space-x-2`}>
          <Grid className="w-5 h-5 text-emerald-600" />
          <span>Active Categories ({categories.length})</span>
        </h3>
        <div className="grid grid-cols-2 gap-2 pt-1 text-stone-700">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center space-x-2.5 p-2.5 bg-stone-50 rounded-xl border border-stone-100 text-stone-800 font-bold text-sm">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-xs text-sm"
                style={{ backgroundColor: c.bgLight, color: c.color }}
              >
                {c.name.substring(c.name.length - 2)}
              </span>
              <span className="truncate">{c.name.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '')}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Utilities for budget cleaning & App parameters resets */}
      <div className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm space-y-4">
        <h3 className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-900')} text-rose-800 flex items-center space-x-2`}>
          <RotateCcw className="w-5 h-5" />
          <span>Housekeeping & Resets</span>
        </h3>

        {/* Clear month manually */}
        <div className="flex items-center justify-between p-2">
          <div className="space-y-1 pr-4">
            <span className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-950')}`}>
              Start New Month Manually
            </span>
            <p className="text-xs text-stone-400 font-semibold leading-relaxed">
              Arrives a new spending loop, archiving previous records.
            </p>
          </div>
          <button
            id="settings-reset-month-btn"
            onClick={() => setShowMonthResetConfirm(true)}
            className="px-4 py-2 bg-amber-500 text-white rounded-xl text-xs font-extrabold hover:bg-amber-600 transition"
          >
            Start Fresh
          </button>
        </div>

        <div className="h-px bg-stone-100" />

        {/* Factory Reset App */}
        <div className="flex items-center justify-between p-2">
          <div className="space-y-1 pr-4">
            <span className={`${textClass('text-base font-extrabold text-stone-800', 'text-lg font-extrabold text-stone-950')}`}>
              Clear App Data
            </span>
            <p className="text-xs text-stone-400 font-semibold leading-relaxed">
              Erases all personal custom setups, names, and backlogged items.
            </p>
          </div>
          <button
            id="settings-reset-app-btn"
            onClick={() => setShowAppResetConfirm(true)}
            className="px-4 py-2 bg-stone-100 hover:bg-rose-50 text-rose-600 rounded-xl text-xs font-bold transition"
          >
            Reset All
          </button>
        </div>
      </div>

      {/* Beautiful humble metadata footer */}
      <div className="p-4 bg-amber-50/50 rounded-2xl text-center border border-amber-100 flex flex-col items-center justify-center space-y-2">
        <Info className="w-5 h-5 text-amber-700" />
        <p className={`${textClass('text-xs text-stone-500 font-semibold', 'text-sm text-stone-600 font-bold')} leading-relaxed max-w-xs mx-auto`}>
          MaaBudget is lovingly made to support senior parents managing budgets easily and with confidence. ❤️
        </p>
        <span className="text-[10px] text-stone-400 font-mono font-bold uppercase tracking-wider">
          v1.0.0 Stable · Offline Saved ✓
        </span>
      </div>

      {/* Layer Modal for EDITING INCOME key pads panel */}
      <AnimatePresence>
        {editingIncome && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 backdrop-blur-xs">
            <div className="absolute inset-0" onClick={() => setEditingIncome(false)} />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 24, stiffness: 210 }}
              className="relative w-full max-w-md bg-white rounded-t-[32px] p-6 shadow-2xl border-t border-stone-200 max-h-[85vh] overflow-y-auto space-y-4"
            >
              <div className="flex justify-between items-center">
                <h2 className={`${textClass('text-lg font-bold text-stone-900', 'text-xl font-extrabold text-stone-900')}`}>
                  Edit Monthly Income Value
                </h2>
                <button
                  id="settings-income-close-btn"
                  onClick={() => setEditingIncome(false)}
                  className="p-1 px-2.5 rounded-lg bg-stone-100 text-stone-500 text-xs font-black"
                >
                  Close
                </button>
              </div>

              {/* Number display */}
              <div className="bg-stone-50 rounded-3xl p-5 border border-stone-100 flex flex-col items-center justify-center">
                <div className="flex items-center space-x-2 text-emerald-700">
                  <span className="text-3xl font-extrabold text-stone-400">₹</span>
                  <span className={`${textClass('text-4xl font-extrabold', 'text-5xl font-black')} font-mono tracking-wide`}>
                    {newIncomeStr ? parseInt(newIncomeStr).toLocaleString('en-IN') : '0'}
                  </span>
                </div>
              </div>

              {/* Custom Number Numpad */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', '⌫'].map((key) => {
                  const isSpecial = key === 'Clear' || key === '⌫';
                  return (
                    <motion.button
                      key={key}
                      id={`edit-income-key-${key}`}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        if (key === 'Clear') keyPadInput('clear');
                        else if (key === '⌫') keyPadInput('back');
                        else keyPadInput(key);
                      }}
                      className={`h-11 rounded-xl flex items-center justify-center font-bold text-stone-800 border bg-white border-stone-200 shadow-xs
                        ${isSpecial ? 'bg-stone-50 text-stone-500 text-base border-stone-250' : 'hover:bg-stone-50'}
                        ${textClass('text-base', 'text-lg')}
                      `}
                    >
                      {key}
                    </motion.button>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  id="settings-save-income-final-btn"
                  onClick={saveIncomeChange}
                  disabled={parseFloat(newIncomeStr || '0') <= 0}
                  className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl flex items-center justify-center shadow-md active:shadow-sm"
                >
                  Apply & Save Budget ✓
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog for New Month reset */}
      <AnimatePresence>
        {showMonthResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-stone-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
              className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl space-y-4 text-center border"
            >
              <AlertCircle className="w-12 h-12 text-amber-500 mx-auto" />
              <div className="space-y-1">
                <h3 className={`${textClass('text-lg font-black text-stone-900', 'text-xl font-black text-stone-950')}`}>
                  Start a new month manually?
                </h3>
                <p className="text-stone-500 text-sm font-medium leading-relaxed">
                  This archives the current expenses and resets the dashboard circular ring back to 100% capacity! Your historical transactions will remain saved in History tab.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  id="reset-month-cancel-btn"
                  onClick={() => setShowMonthResetConfirm(false)}
                  className="py-3 bg-stone-100 hover:bg-stone-200 font-extrabold text-stone-600 rounded-2xl text-xs transition"
                >
                  No, Keep It
                </button>
                <button
                  id="reset-month-confirm"
                  onClick={() => {
                    onResetMonth();
                    setShowMonthResetConfirm(false);
                  }}
                  className="py-3 bg-amber-500 hover:bg-amber-600 font-extrabold text-white rounded-2xl text-xs flex items-center justify-center space-x-1.5 shadow-sm transition"
                >
                  <Check className="w-4 h-4" />
                  <span>Yes, Start Fresh</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog for Factory Reset App */}
      <AnimatePresence>
        {showAppResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-stone-900/40 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
              className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl space-y-4 text-center border"
            >
              <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" strokeWidth={2} />
              <div className="space-y-1">
                <h3 className={`${textClass('text-lg font-black text-stone-950', 'text-xl font-black text-stone-950')}`}>
                  Completely clear all data?
                </h3>
                <p className="text-stone-500 text-sm font-medium leading-relaxed">
                  Warning! This is irreversible and will erase your welcome setups, custom names, all expenses, and everything else.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  id="reset-app-cancel-btn"
                  onClick={() => setShowAppResetConfirm(false)}
                  className="py-3 bg-stone-100 hover:bg-stone-200 font-extrabold text-stone-600 rounded-2xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  id="reset-app-confirm"
                  onClick={() => {
                    onResetApp();
                    setShowAppResetConfirm(false);
                  }}
                  className="py-3 bg-rose-600 hover:bg-rose-700 font-extrabold text-white rounded-2xl text-xs transition shadow-md"
                >
                  Erase Everything
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
