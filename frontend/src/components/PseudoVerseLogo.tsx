import React from 'react';

export const PseudoVerseLogo: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect width="32" height="32" rx="7" fill="#4F46E5" />
    {/* Geometric P + Graph Node monogram */}
    <path
      d="M10 23V9H17.5C20.5 9 22.5 10.8 22.5 13.5C22.5 16.2 20.5 18 17.5 18H13.5"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="10" cy="23" r="2.2" fill="#A5B4FC" />
    <circle cx="17.5" cy="13.5" r="2" fill="#FFFFFF" />
    <circle cx="22" cy="22.5" r="2.2" fill="#34D399" />
    <path d="M15.5 18L20.5 21.5" stroke="#A5B4FC" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

