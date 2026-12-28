import React from 'react';

export default function LocationThumb({ id }) {
  switch (id) {
    case 'white-rann':
      return (
        <svg viewBox="0 0 120 100" className="thumb-svg">
          <defs>
            <linearGradient id="skyRann" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff9a5a" />
              <stop offset="100%" stopColor="#ffd89b" />
            </linearGradient>
          </defs>
          <rect width="120" height="100" fill="url(#skyRann)" />
          <circle cx="88" cy="30" r="14" fill="#fff3c4" />
          <rect x="0" y="62" width="120" height="38" fill="#f5f3ff" />
          <path d="M18 65 L35 42 L52 65 Z" fill="#ffffff" stroke="#e94e77" strokeWidth="2" />
          <rect x="31" y="55" width="8" height="10" rx="4" fill="#3a235a" />
          <path d="M58 65 L75 44 L92 65 Z" fill="#fff9e6" stroke="#f59e0b" strokeWidth="2" />
          <rect x="71" y="56" width="8" height="9" rx="4" fill="#3a235a" />
          <path d="M0 78 Q60 72 120 80 L120 100 L0 100 Z" fill="#e6e1f9" />
        </svg>
      );
    case 'mandvi':
      return (
        <svg viewBox="0 0 120 100" className="thumb-svg">
          <rect width="120" height="100" fill="#89cff0" />
          <circle cx="92" cy="24" r="12" fill="#ffe066" />
          <rect x="0" y="56" width="120" height="22" fill="#1e88e5" />
          <path d="M0 75 Q60 69 120 77 L120 100 L0 100 Z" fill="#f6c47b" />
          {/* Windmill */}
          <line x1="28" y1="68" x2="28" y2="30" stroke="#ffffff" strokeWidth="3" />
          <line x1="28" y1="30" x2="18" y2="20" stroke="#ffffff" strokeWidth="2.2" />
          <line x1="28" y1="30" x2="40" y2="26" stroke="#ffffff" strokeWidth="2.2" />
          <line x1="28" y1="30" x2="24" y2="43" stroke="#ffffff" strokeWidth="2.2" />
          {/* Boat */}
          <path d="M62 66 L94 66 L87 73 L68 73 Z" fill="#8d4925" />
          <path d="M77 66 L77 45 L91 62 Z" fill="#fff8e7" />
        </svg>
      );
    case 'kalo-dungar':
      return (
        <svg viewBox="0 0 120 100" className="thumb-svg">
          <rect width="120" height="100" fill="#7c5cbf" />
          <circle cx="30" cy="26" r="12" fill="#ffd166" />
          <rect x="0" y="66" width="120" height="34" fill="#e8e5f5" />
          <path d="M-5 85 L42 36 L88 78 L125 54 L125 100 L-5 100 Z" fill="#3b2859" />
          <path d="M18 85 L58 46 L104 88 Z" fill="#523a78" />
          <rect x="52" y="34" width="12" height="14" fill="#f7b267" />
          <polygon points="50,34 58,22 66,34" fill="#e76f51" />
        </svg>
      );
    case 'bhuj':
      return (
        <svg viewBox="0 0 120 100" className="thumb-svg">
          <rect width="120" height="100" fill="#f4a261" />
          <rect x="0" y="74" width="120" height="26" fill="#d48c54" />
          {/* Prag Mahal Clocktower */}
          <rect x="46" y="24" width="28" height="54" fill="#c97a40" />
          <polygon points="44,24 60,8 76,24" fill="#8c4a27" />
          <circle cx="60" cy="40" r="6" fill="#fff3c4" />
          <rect x="18" y="48" width="28" height="30" fill="#e09f67" />
          <rect x="74" y="48" width="28" height="30" fill="#e09f67" />
          <path d="M26 78 L26 62 A6 6 0 0 1 38 62 L38 78 Z" fill="#4a2836" />
          <path d="M82 78 L82 62 A6 6 0 0 1 94 62 L94 78 Z" fill="#4a2836" />
          {/* Kites */}
          <polygon points="22,22 28,16 34,22 28,28" fill="#ef476f" />
          <polygon points="90,26 95,21 100,26 95,31" fill="#06d6a0" />
        </svg>
      );
    case 'dholavira':
    default:
      return (
        <svg viewBox="0 0 120 100" className="thumb-svg">
          <rect width="120" height="100" fill="#6ec6ff" />
          <circle cx="60" cy="34" r="13" fill="#fff5b8" />
          <rect x="0" y="54" width="120" height="46" fill="#d9f2ff" />
          {/* Road to Heaven */}
          <polygon points="56,54 64,54 88,100 32,100" fill="#424656" />
          <line x1="60" y1="56" x2="60" y2="98" stroke="#ffd166" strokeWidth="2" strokeDasharray="5 4" />
          {/* Ancient stone pillars */}
          <rect x="12" y="58" width="10" height="18" fill="#b08968" />
          <rect x="98" y="58" width="10" height="18" fill="#b08968" />
        </svg>
      );
  }
}
