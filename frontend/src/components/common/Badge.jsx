import React from 'react';

const Badge = ({ children, variant = 'default', className = '' }) => {
  const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold font-display uppercase tracking-wider border-2";
  
  const variants = {
    default: "bg-stone-100 text-stone-800 border-stone-800",
    primary: "bg-primary text-darkBase border-darkBase",
    accent: "bg-accent/10 text-accent border-accent",
    success: "bg-green-100 text-green-800 border-green-800",
    warning: "bg-yellow-100 text-yellow-800 border-yellow-800",
  };

  return (
    <span className={`${baseClasses} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
