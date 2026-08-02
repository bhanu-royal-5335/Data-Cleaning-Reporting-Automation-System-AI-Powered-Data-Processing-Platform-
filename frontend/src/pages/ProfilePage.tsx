import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { User, Sun, Moon, Key, Cpu, ShieldCheck } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <User className="w-6 h-6 text-brand-500" />
          Profile & System Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your account preferences, theme, and AI engine microservice configuration.
        </p>
      </div>

      <div className="glass-panel p-6 rounded-3xl border space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-500 to-blue-400 text-white font-extrabold text-xl flex items-center justify-center shadow-lg shadow-brand-500/30">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{user?.name || 'Demo User'}</h2>
            <p className="text-xs text-slate-400">{user?.email || 'user@platform.ai'}</p>
            <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/10 text-brand-500 uppercase">
              Role: {user?.role || 'User'}
            </span>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Appearance & Theme Mode</h3>
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-800/60">
            <div className="flex items-center gap-3">
              {isDark ? <Moon className="w-5 h-5 text-brand-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {isDark ? 'Dark Glassmorphism Theme' : 'Light SaaS Theme'}
                </p>
                <p className="text-[11px] text-slate-400">Toggle system dark or light color scheme.</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="px-4 py-2 rounded-xl bg-brand-500 text-white font-bold text-xs shadow-md"
            >
              Switch to {isDark ? 'Light' : 'Dark'} Mode
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-brand-500" /> Microservice Integration Status
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Backend REST API</span>
              <span className="font-bold text-slate-800 dark:text-white mt-1 block">http://localhost:5000</span>
              <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500">
                Connected
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-100/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">Python Data Service</span>
              <span className="font-bold text-slate-800 dark:text-white mt-1 block">http://localhost:5001</span>
              <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500">
                Connected (Pandas & ReportLab)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
