import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  color?: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple';
  trend?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  color = 'blue',
  trend
}) => {
  const colorMap = {
    blue: 'from-blue-500/20 to-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20',
    emerald: 'from-emerald-500/20 to-teal-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    amber: 'from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    rose: 'from-rose-500/20 to-red-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    purple: 'from-purple-500/20 to-indigo-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  };

  return (
    <div className="glass-panel p-5 rounded-2xl relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 border">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {title}
          </p>
          <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {value}
          </h3>
          {subtext && (
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
              {subtext}
            </p>
          )}
          {trend && (
            <span className="inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              {trend}
            </span>
          )}
        </div>
        <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${colorMap[color]} border shadow-inner`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
