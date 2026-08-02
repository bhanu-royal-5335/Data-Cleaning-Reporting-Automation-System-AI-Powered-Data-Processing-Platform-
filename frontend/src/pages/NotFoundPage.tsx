import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, Home } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center space-y-4">
      <div className="p-4 rounded-3xl bg-brand-500/10 text-brand-500">
        <FileQuestion className="w-16 h-16" />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">404 - Page Not Found</h1>
      <p className="text-xs text-slate-400 max-w-sm">
        The requested page or dataset route does not exist.
      </p>
      <Link
        to="/"
        className="px-5 py-2.5 rounded-xl bg-brand-500 text-white font-bold text-xs shadow-md flex items-center gap-2"
      >
        <Home className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
};
