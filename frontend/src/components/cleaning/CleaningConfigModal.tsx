import React, { useState } from 'react';
import { CleaningOptions } from '../../types';
import { Settings2, Sparkles, X, Check } from 'lucide-react';

interface CleaningConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (options: CleaningOptions) => void;
  initialOptions?: Partial<CleaningOptions>;
  columnNames?: string[];
}

export const CleaningConfigModal: React.FC<CleaningConfigModalProps> = ({
  isOpen,
  onClose,
  onApply,
  initialOptions = {},
  columnNames = []
}) => {
  const [options, setOptions] = useState<CleaningOptions>({
    duplicate_action: initialOptions.duplicate_action || 'remove',
    missing_strategy: initialOptions.missing_strategy || 'auto',
    outlier_method: initialOptions.outlier_method || 'iqr',
    outlier_threshold: initialOptions.outlier_threshold || 1.5,
    outlier_action: initialOptions.outlier_action || 'cap',
    feature_engineering: initialOptions.feature_engineering ?? true,
    custom_strategies: initialOptions.custom_strategies || {}
  });

  if (!isOpen) return null;

  const handleCustomStrategy = (col: string, strat: string) => {
    setOptions(prev => ({
      ...prev,
      custom_strategies: {
        ...prev.custom_strategies,
        [col]: strat
      }
    }));
  };

  const handleSave = () => {
    onApply(options);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-500">
              <Settings2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Data Cleaning & Imputation Pipeline Setup
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize automated rules, statistical thresholds, & feature extraction.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Controls */}
        <div className="space-y-5">
          {/* Missing Value Strategy */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-3">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              1. Missing Value Imputation Strategy
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'auto', label: 'AI Auto-Detect' },
                { id: 'mean', label: 'Numerical Mean' },
                { id: 'median', label: 'Numerical Median' },
                { id: 'mode', label: 'Categorical Mode' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setOptions({ ...options, missing_strategy: item.id as any })}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    options.missing_strategy === item.id
                      ? 'bg-brand-500 text-white border-brand-500 shadow-md shadow-brand-500/20'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Outlier Detection Strategy */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 space-y-3">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
              2. Outlier Detection Method & Action
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-[11px] text-slate-500 font-medium block mb-1.5">Statistical Algorithm</span>
                <select
                  value={options.outlier_method}
                  onChange={(e) => setOptions({ ...options, outlier_method: e.target.value as any })}
                  className="w-full text-xs p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="iqr">IQR Method (Interquartile Range 1.5x)</option>
                  <option value="zscore">Z-Score Method (|z| &gt; 3.0)</option>
                </select>
              </div>

              <div>
                <span className="text-[11px] text-slate-500 font-medium block mb-1.5">Outlier Action</span>
                <select
                  value={options.outlier_action}
                  onChange={(e) => setOptions({ ...options, outlier_action: e.target.value as any })}
                  className="w-full text-xs p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="cap">Cap Values at Upper/Lower Bounds</option>
                  <option value="remove">Remove Rows with Outliers</option>
                  <option value="ignore">Highlight Only (No Mutation)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Duplicate Rows & Feature Engineering */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-2">
                3. Duplicate Rows
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOptions({ ...options, duplicate_action: 'remove' })}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border ${
                    options.duplicate_action === 'remove'
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Remove Duplicates
                </button>
                <button
                  type="button"
                  onClick={() => setOptions({ ...options, duplicate_action: 'keep' })}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border ${
                    options.duplicate_action === 'keep'
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Keep Duplicates
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-2">
                4. Automated Feature Engineering
              </span>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.feature_engineering}
                  onChange={(e) => setOptions({ ...options, feature_engineering: e.target.checked })}
                  className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500"
                />
                <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                  Generate Date Parts, Revenue Bins & Segments
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-blue-500 text-white text-xs font-semibold shadow-lg shadow-brand-500/25 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Apply Pipeline Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};
