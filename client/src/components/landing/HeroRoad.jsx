import React from 'react';

export default function HeroRoad() {
  return (
    <div className="hero-road" aria-hidden="true">
      <div className="hero-road__line" />
      <svg
        className="hero-road__truck"
        viewBox="0 0 64 32"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="0" y="4" width="38" height="20" rx="2" />
        <path d="M40 10h12l9 9v5H40z" />
        <path d="M44 13h7l5 5H44z" fill="#fff" opacity="0.85" />
        <circle cx="12" cy="26" r="4.5" stroke="#fff" strokeWidth="1.5" />
        <circle cx="50" cy="26" r="4.5" stroke="#fff" strokeWidth="1.5" />
      </svg>
    </div>
  );
}
