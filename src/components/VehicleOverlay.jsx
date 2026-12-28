import React from 'react';

export default function VehicleOverlay({ vehicle, steer, speedKmh }) {
  const isMoving = speedKmh > 1;
  const tiltDeg = Math.max(-14, Math.min(14, steer * 14));

  return (
    <div
      className={`vehicle-stage ${isMoving ? 'moving' : ''}`}
      style={{ transform: `translateX(-50%) rotate(${tiltDeg}deg)` }}
    >
      <div className="vehicle-shadow" />
      <VehicleArt id={vehicle.id} />
    </div>
  );
}

function VehicleArt({ id }) {
  switch (id) {
    case 'thar':
      return (
        <svg viewBox="0 0 140 120" className="vehicle-svg">
          {/* Rear 3D view of 4x4 Thar */}
          <rect x="24" y="42" width="92" height="52" rx="12" fill="#1e293b" stroke="#0f172a" strokeWidth="3" />
          <rect x="30" y="20" width="80" height="32" rx="8" fill="#334155" stroke="#0f172a" strokeWidth="3" />
          <rect x="38" y="26" width="64" height="20" rx="4" fill="#93c5fd" opacity="0.8" />
          {/* Rear spare tyre */}
          <circle cx="70" cy="68" r="19" fill="#111827" stroke="#475569" strokeWidth="4" />
          <circle cx="70" cy="68" r="8" fill="#cbd5e1" />
          {/* Tail lights */}
          <rect x="28" y="54" width="12" height="16" rx="3" fill="#ef4444" />
          <rect x="100" y="54" width="12" height="16" rx="3" fill="#ef4444" />
          {/* Wheels */}
          <rect x="18" y="84" width="22" height="22" rx="5" fill="#0f172a" />
          <rect x="100" y="84" width="22" height="22" rx="5" fill="#0f172a" />
          {/* GJ-12 Kutch Plate */}
          <rect x="52" y="90" width="36" height="10" rx="2" fill="#f8fafc" />
          <text x="70" y="98" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#111827">GJ-12</text>
        </svg>
      );
    case 'auto':
      return (
        <svg viewBox="0 0 140 120" className="vehicle-svg">
          {/* Classic Yellow-Green Auto Rickshaw */}
          <path d="M34 48 Q70 16 106 48 L108 92 L32 92 Z" fill="#facc15" stroke="#1f2937" strokeWidth="3" />
          <rect x="32" y="64" width="76" height="28" rx="6" fill="#15803d" stroke="#1f2937" strokeWidth="3" />
          <rect x="44" y="40" width="52" height="18" rx="6" fill="#1f2937" opacity="0.85" />
          <rect x="38" y="72" width="12" height="8" rx="2" fill="#ef4444" />
          <rect x="90" y="72" width="12" height="8" rx="2" fill="#ef4444" />
          <rect x="54" y="80" width="32" height="9" rx="2" fill="#fde047" />
          <text x="70" y="87" textAnchor="middle" fontSize="6" fontWeight="800" fill="#111827">GJ-12</text>
          <rect x="26" y="86" width="16" height="20" rx="5" fill="#111827" />
          <rect x="98" y="86" width="16" height="20" rx="5" fill="#111827" />
        </svg>
      );
    case 'camel':
      return (
        <svg viewBox="0 0 140 120" className="vehicle-svg">
          {/* Kutchi Decorated Camel Cart */}
          <ellipse cx="70" cy="46" rx="20" ry="24" fill="#d97706" />
          <circle cx="70" cy="24" r="10" fill="#b45309" />
          {/* Colourful Kutchi blanket */}
          <path d="M52 46 L88 46 L84 64 L56 64 Z" fill="#e11d48" stroke="#facc15" strokeWidth="2.5" />
          {/* Wooden Cart */}
          <rect x="32" y="64" width="76" height="26" rx="6" fill="#92400e" stroke="#451a03" strokeWidth="3" />
          <line x1="36" y1="74" x2="104" y2="74" stroke="#facc15" strokeWidth="2.5" strokeDasharray="6 4" />
          {/* Big Cart Wheels */}
          <rect x="20" y="68" width="10" height="38" rx="4" fill="#78350f" stroke="#292524" strokeWidth="2" />
          <rect x="110" y="68" width="10" height="38" rx="4" fill="#78350f" stroke="#292524" strokeWidth="2" />
        </svg>
      );
    case 'motorbike':
    case 'scooter':
      return (
        <svg viewBox="0 0 140 120" className="vehicle-svg">
          {/* Rider + Two-wheeler rear view */}
          <rect x="61" y="66" width="18" height="40" rx="8" fill="#111827" />
          <path d="M46 66 Q70 52 94 66 L88 86 L52 86 Z" fill={id === 'motorbike' ? '#dc2626' : '#0ea5e9'} stroke="#0f172a" strokeWidth="3" />
          <rect x="60" y="72" width="20" height="7" rx="3" fill="#ef4444" />
          {/* Handlebars */}
          <line x1="36" y1="48" x2="104" y2="48" stroke="#e2e8f0" strokeWidth="5" strokeLinecap="round" />
          {/* Rider jacket & helmet */}
          <rect x="52" y="34" width="36" height="32" rx="14" fill="#312e81" />
          <circle cx="70" cy="22" r="14" fill="#facc15" stroke="#1e1b4b" strokeWidth="3" />
        </svg>
      );
    case 'bicycle':
      return (
        <svg viewBox="0 0 140 120" className="vehicle-svg">
          <rect x="65" y="66" width="10" height="42" rx="5" fill="#111827" />
          <line x1="42" y1="46" x2="98" y2="46" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
          <rect x="56" y="38" width="28" height="30" rx="12" fill="#06b6d4" />
          <circle cx="70" cy="24" r="12" fill="#fde68a" stroke="#1f2937" strokeWidth="2.5" />
          <rect x="58" y="68" width="24" height="6" rx="3" fill="#ef4444" />
        </svg>
      );
    case 'chhakdo':
      return (
        <svg viewBox="0 0 140 120" className="vehicle-svg">
          {/* Kutchi Chhakdo */}
          <rect x="26" y="36" width="88" height="54" rx="8" fill="#0284c7" stroke="#0f172a" strokeWidth="3" />
          <rect x="30" y="24" width="80" height="16" rx="4" fill="#f97316" />
          <line x1="32" y1="62" x2="108" y2="62" stroke="#facc15" strokeWidth="4" />
          <rect x="50" y="72" width="40" height="11" rx="2" fill="#f8fafc" />
          <text x="70" y="80" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="#111827">KUTCH</text>
          <rect x="18" y="84" width="18" height="22" rx="5" fill="#111827" />
          <rect x="104" y="84" width="18" height="22" rx="5" fill="#111827" />
        </svg>
      );
    case 'foot':
    default:
      return (
        <svg viewBox="0 0 140 120" className="vehicle-svg">
          {/* Explorer walking */}
          <rect x="56" y="74" width="11" height="28" rx="5" fill="#1e293b" />
          <rect x="73" y="74" width="11" height="28" rx="5" fill="#1e293b" />
          <rect x="50" y="40" width="40" height="38" rx="14" fill="#f59e0b" stroke="#1e1b4b" strokeWidth="2.5" />
          {/* Backpack */}
          <rect x="56" y="46" width="28" height="26" rx="8" fill="#7c3aed" stroke="#1e1b4b" strokeWidth="2" />
          <circle cx="70" cy="24" r="13" fill="#fed7aa" stroke="#1e1b4b" strokeWidth="2.5" />
          <path d="M57 22 Q70 10 83 22 Z" fill="#1e1b4b" />
        </svg>
      );
  }
}
