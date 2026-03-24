import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="card-industrial animate-pulse">
      <div className="flex gap-4 items-start">
        <div className="w-16 h-16 bg-stone-200 rounded-lg shrink-0"></div>
        <div className="flex-1 space-y-3">
          <div className="h-4 bg-stone-200 rounded w-3/4"></div>
          <div className="h-3 bg-stone-200 rounded w-1/2"></div>
          <div className="flex gap-2 mt-4">
            <div className="h-6 w-16 bg-stone-200 rounded-full"></div>
            <div className="h-6 w-16 bg-stone-200 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;
