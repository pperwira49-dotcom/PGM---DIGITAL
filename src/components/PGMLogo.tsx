import React from "react";

export function PGMLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <defs>
        <linearGradient id="pgm-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF0080" />
          <stop offset="50%" stopColor="#7928CA" />
          <stop offset="100%" stopColor="#0070F3" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <path d="M50 10L90 30L90 70L50 90L10 70L10 30L50 10Z" stroke="url(#pgm-grad)" strokeWidth="4" filter="url(#glow)" fill="transparent" />
      <path d="M50 25L75 38L75 62L50 75L25 62L25 38L50 25Z" fill="url(#pgm-grad)" opacity="0.8" />
      <text x="50" y="55" fill="white" fontSize="18" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle" dominantBaseline="middle" letterSpacing="2">PGM</text>
    </svg>
  );
}
