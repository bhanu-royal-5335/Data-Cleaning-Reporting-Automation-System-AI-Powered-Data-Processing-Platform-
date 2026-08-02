import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileSpreadsheet,
  UploadCloud,
  BarChart3,
  History,
  User,
  Sparkles,
  Zap
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Datasets', path: '/datasets', icon: FileSpreadsheet },
    { label: 'Upload & Clean', path: '/upload', icon: UploadCloud },
    { label: 'Analytics & Reports', path: '/analytics', icon: BarChart3 },
    { label: 'Audit Logs', path: '/audit-logs', icon: History },
    { label: 'Profile Settings', path: '/profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between h-screen sticky top-0 z-30 transition-colors">
      <div>
        {/* Brand Logo Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800 gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-brand-500 to-blue-400 flex items-center justify-center text-white shadow-lg shadow-brand-500/25">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-bold text-base bg-gradient-to-r from-brand-600 to-blue-500 bg-clip-text text-transparent">
              CleanData AI
            </h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">
              Processing Platform
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20 translate-x-0.5'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Banner */}
      <div className="p-4 m-4 rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-slate-900 text-white p-4 relative overflow-hidden shadow-xl">
        <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-brand-500/20 rounded-full blur-xl"></div>
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-brand-300" />
          <span className="text-xs font-semibold text-brand-200">AI Data Engine</span>
        </div>
        <p className="text-xs text-slate-300 mb-3">
          Automatic IQR outlier capping & ML feature generator ready.
        </p>
        <div className="inline-block px-2.5 py-1 text-[11px] font-semibold bg-brand-500/40 text-brand-200 rounded-lg border border-brand-400/30">
          v1.0 Production
        </div>
      </div>
    </aside>
  );
};
