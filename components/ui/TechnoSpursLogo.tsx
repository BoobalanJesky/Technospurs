'use client';

import React from 'react';

interface TechnoSpursLogoProps {
  width?: number;
  height?: number;
  className?: string;
}

const TechnoSpursLogo = ({ 
  width = 48, 
  height = 48, 
  className = "" 
}: TechnoSpursLogoProps) => {
  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 48 48" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background Circle */}
      <circle cx="24" cy="24" r="22" fill="url(#technoGradient)" stroke="#e5e7eb" strokeWidth="2"/>
      
      {/* Tech Symbol */}
      <g transform="translate(24, 24)">
        {/* Central Gear */}
        <circle cx="0" cy="0" r="8" fill="white" fillOpacity="0.9"/>
        
        {/* Gear Teeth */}
        <path 
          d="M-2,-8 L2,-8 L3,-10 L-3,-10 Z
             M8,-2 L8,2 L10,3 L10,-3 Z
             M2,8 L-2,8 L-3,10 L3,10 Z
             M-8,2 L-8,-2 L-10,-3 L-10,3 Z" 
          fill="white" 
          fillOpacity="0.7"
        />
        
        {/* Inner Circle */}
        <circle cx="0" cy="0" r="4" fill="url(#innerGradient)"/>
        
        {/* TS Letters */}
        <text 
          x="0" 
          y="2" 
          textAnchor="middle" 
          fill="white" 
          fontSize="6" 
          fontWeight="700"
          fontFamily="Inter, sans-serif"
        >
          TS
        </text>
      </g>
      
      <defs>
        <linearGradient id="technoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#667eea" />
          <stop offset="50%" stopColor="#764ba2" />
          <stop offset="100%" stopColor="#f093fb" />
        </linearGradient>
        <linearGradient id="innerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export default TechnoSpursLogo;
