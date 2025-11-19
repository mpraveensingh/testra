import React from 'react'

interface LogoProps {
  variant?: 'full' | 'icon' | 'horizontal'
  className?: string
  dark?: boolean
}

export function Logo({ variant = 'full', className = '', dark = false }: LogoProps) {
  if (variant === 'icon') {
    return (
      <svg 
        width="40" 
        height="40" 
        viewBox="0 0 64 64" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <g transform="translate(12, 4)">
          <path d="M8 4 L8 45 Q8 54 17 54 L23 54 Q32 54 32 45 L32 4 Z" fill="#3B82F6" opacity="0.15"/>
          <path d="M8 4 L8 45 Q8 54 17 54 L23 54 Q32 54 32 45 L32 4" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <path d="M10.5 30 L10.5 45 Q10.5 51.5 17 51.5 L23 51.5 Q29.5 51.5 29.5 45 L29.5 30 Z" fill="#3B82F6" opacity="0.9"/>
          <circle cx="16" cy="38" r="2.5" fill="#60A5FA" opacity="0.7"/>
          <circle cx="24" cy="42" r="2" fill="#60A5FA" opacity="0.7"/>
          <circle cx="20" cy="34" r="2" fill="#60A5FA" opacity="0.7"/>
          <defs>
            <linearGradient id="rimGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="1" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect x="6" y="0" width="28" height="5" rx="2.5" fill="url(#rimGradient)"/>
          <path d="M12 10 Q13 8 14 10 L14 40 Q13 42 12 40 Z" fill="white" opacity="0.2"/>
        </g>
      </svg>
    )
  }

  if (variant === 'horizontal') {
    return (
      <svg 
        width="140" 
        height="40" 
        viewBox="0 0 140 40" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <g id="test-tube-compact">
          <path d="M8 4 L8 30 Q8 35 12.5 35 L17.5 35 Q22 35 22 30 L22 4 Z" fill="#3B82F6" opacity="0.2"/>
          <path d="M8 4 L8 30 Q8 35 12.5 35 L17.5 35 Q22 35 22 30 L22 4" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <path d="M9.5 22 L9.5 30 Q9.5 33.5 12.5 33.5 L17.5 33.5 Q20.5 33.5 20.5 30 L20.5 22 Z" fill="#3B82F6" opacity="0.85"/>
          <circle cx="13" cy="26" r="1.5" fill="#60A5FA" opacity="0.7"/>
          <circle cx="17" cy="28" r="1.2" fill="#60A5FA" opacity="0.7"/>
          <circle cx="15" cy="24" r="1" fill="#60A5FA" opacity="0.7"/>
          <rect x="6.5" y="2" width="17" height="2.5" rx="1.25" fill="#3B82F6"/>
          <line x1="6.5" y1="3.5" x2="23.5" y2="3.5" stroke="#1E40AF" strokeWidth="1"/>
        </g>
        <text x="32" y="28" fontFamily="Arial, sans-serif" fontSize="22" fontWeight="bold" fill={dark ? "#F8FAFC" : "#1E293B"}>
          Testra
        </text>
      </svg>
    )
  }

  // Full logo with text
  return (
    <svg 
      width="200" 
      height="60" 
      viewBox="0 0 200 60" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g id="test-tube">
        <path d="M20 8 L20 45 Q20 52 27 52 L33 52 Q40 52 40 45 L40 8 Z" fill={dark ? "#60A5FA" : "#3B82F6"} opacity="0.2"/>
        <path d="M20 8 L20 45 Q20 52 27 52 L33 52 Q40 52 40 45 L40 8" stroke={dark ? "#60A5FA" : "#3B82F6"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        <path d="M22 35 L22 45 Q22 50 27 50 L33 50 Q38 50 38 45 L38 35 Z" fill="#3B82F6" opacity={dark ? 0.9 : 0.8}/>
        <circle cx="27" cy="40" r="2" fill={dark ? "#93C5FD" : "#60A5FA"} opacity={dark ? 0.8 : 0.6}/>
        <circle cx="33" cy="43" r="1.5" fill={dark ? "#93C5FD" : "#60A5FA"} opacity={dark ? 0.8 : 0.6}/>
        <circle cx="30" cy="37" r="1.5" fill={dark ? "#93C5FD" : "#60A5FA"} opacity={dark ? 0.8 : 0.6}/>
        <rect x="18" y="6" width="24" height="3" rx="1.5" fill={dark ? "#60A5FA" : "#3B82F6"}/>
        <line x1="18" y1="8" x2="42" y2="8" stroke={dark ? "#3B82F6" : "#1E40AF"} strokeWidth="1.5"/>
        <line x1="41" y1="15" x2="44" y2="15" stroke={dark ? "#64748B" : "#94A3B8"} strokeWidth="1"/>
        <line x1="41" y1="25" x2="44" y2="25" stroke={dark ? "#64748B" : "#94A3B8"} strokeWidth="1"/>
        <line x1="41" y1="35" x2="44" y2="35" stroke={dark ? "#64748B" : "#94A3B8"} strokeWidth="1"/>
      </g>
      <text x="60" y="40" fontFamily="Arial, sans-serif" fontSize="32" fontWeight="bold" fill={dark ? "#F8FAFC" : "#1E293B"}>
        Testra
      </text>
      <text x="60" y="52" fontFamily="Arial, sans-serif" fontSize="10" fill={dark ? "#94A3B8" : "#64748B"}>
        Test Management
      </text>
    </svg>
  )
}

export default Logo
