import React from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

interface QualityGaugeProps {
  score: number;
}

export const QualityGauge: React.FC<QualityGaugeProps> = ({ score }) => {
  const getGradient = (s: number) => {
    if (s >= 85) return 'from-emerald-500 to-teal-400';
    if (s >= 60) return 'from-amber-500 to-yellow-400';
    return 'from-rose-500 to-red-400';
  };

  const getLabel = (s: number) => {
    if (s >= 90) return 'Excellent Quality';
    if (s >= 75) return 'Good Quality';
    if (s >= 50) return 'Needs Cleaning';
    return 'Poor Quality';
  };

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden border">
      <div className="relative w-36 h-36 flex items-center justify-center">
        {/* Outer Circular Ring */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
          <path
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="3.5"
            stroke="currentColor"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path
            className={`transition-all duration-1000 ease-out text-brand-500`}
            strokeDasharray={`${score}, 100`}
            strokeWidth="3.5"
            strokeLinecap="round"
            stroke="currentColor"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span className="text-3xl font-black bg-gradient-to-r from-brand-600 to-blue-500 bg-clip-text text-transparent">
            {score}%
          </span>
          <span className="text-[10px] uppercase font-bold text-slate-400">Score</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-1.5">
        {score >= 70 ? (
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
        ) : (
          <AlertTriangle className="w-4 h-4 text-amber-500" />
        )}
        <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{getLabel(score)}</span>
      </div>
      <p className="text-[11px] text-slate-400 mt-1 max-w-[200px]">
        Calculated from completeness, validity, & uniqueness indices.
      </p>
    </div>
  );
};
