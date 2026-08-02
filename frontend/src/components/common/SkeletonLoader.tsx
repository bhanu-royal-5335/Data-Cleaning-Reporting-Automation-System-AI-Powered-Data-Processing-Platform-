import React from 'react';

export const SkeletonLoader: React.FC = () => {
  return (
    <div className="space-y-4 w-full animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl skeleton"></div>
        ))}
      </div>
      <div className="h-64 rounded-2xl skeleton"></div>
      <div className="h-48 rounded-2xl skeleton"></div>
    </div>
  );
};
