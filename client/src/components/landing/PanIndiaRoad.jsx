import React from 'react';

export default function PanIndiaRoad() {
  return (
    <div className="pan-india-road hero-road" aria-hidden="true">
      <style>{`
        .pan-india-road{position:absolute;left:0;bottom:0;width:100%;height:50px;overflow:hidden;pointer-events:none;z-index:5}
        .pan-india-road .hero-road__line{position:absolute;bottom:0;width:100%;height:4px;
          background:repeating-linear-gradient(90deg,#CBD5E1 0 24px,transparent 24px 48px);
          animation:road-left 1.5s linear infinite}
        .pan-india-road .hero-road__truck{position:absolute;bottom:5px;left:110%;width:52px;height:auto;color:#D62828;
          transform:scaleX(-1);animation:truck-left 14s linear infinite}
        @keyframes truck-left{from{left:110%}to{left:-80px}}
        @keyframes road-left{from{background-position:0 0}to{background-position:-48px 0}}
        @media (prefers-reduced-motion:reduce){.pan-india-road .hero-road__line,.pan-india-road .hero-road__truck{animation:none}}
      `}</style>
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
