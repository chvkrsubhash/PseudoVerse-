import React from 'react';

export const PseudoVerseLogo: React.FC<{ size?: number; className?: string }> = ({
  size = 32,
  className = '',
}) => (
  <img
    src="/logo.png"
    alt="PseudoVerse logo"
    width={size}
    height={size}
    className={`shrink-0 rounded-md bg-white object-contain p-0.5 shadow-xs ${className}`}
  />
);
