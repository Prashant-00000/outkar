import React from 'react';
import { Star, StarHalf } from 'lucide-react';

const RatingStars = ({ rating, max = 5, size = 16, className = "" }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  const emptyStars = max - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className={`flex items-center gap-0.5 text-primary ${className}`}>
      {[...Array(fullStars)].map((_, i) => (
        <Star key={`full-${i}`} size={size} fill="currentColor" strokeWidth={1} />
      ))}
      
      {hasHalfStar && (
        <div className="relative">
          <Star size={size} className="text-stone-300" strokeWidth={1} />
          <div className="absolute top-0 left-0 overflow-hidden w-[50%]">
            <Star size={size} fill="currentColor" strokeWidth={1} />
          </div>
        </div>
      )}
      
      {[...Array(emptyStars)].map((_, i) => (
        <Star key={`empty-${i}`} size={size} className="text-stone-300" strokeWidth={1} />
      ))}
    </div>
  );
};

export default RatingStars;
