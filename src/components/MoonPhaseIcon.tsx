import React from 'react';
import { MoonPhaseKind } from '../utils/moonPhase';

export interface MoonPhaseIconProps {
  kind: MoonPhaseKind;
  className?: string;
}

/**
 * Custom 24x24 SVG moon phase icon matching icons/moon-*.svg 1:1.
 * Expects the hemisphere-adjusted `visualKind` from getMoonPhaseForLocation().
 */
export const MoonPhaseIcon: React.FC<MoonPhaseIconProps> = ({
  kind,
  className = 'w-4 h-4',
}) => {
  switch (kind) {
    case 'new-moon':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#334155" stroke="#64748B" strokeWidth="1.3" />
          <circle cx="12" cy="12" r="6.8" stroke="#475569" strokeWidth="0.7" strokeDasharray="2 2" />
        </svg>
      );
    case 'waxing-crescent':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#334155" />
          <path d="M12 3 A9 9 0 0 1 12 21 A4.6 9 0 0 0 12 3 Z" fill="#FDE68A" />
          <circle cx="12" cy="12" r="9" stroke="#64748B" strokeWidth="1.2" />
        </svg>
      );
    case 'first-quarter':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#334155" />
          <path d="M12 3 A9 9 0 0 1 12 21 L12 3 Z" fill="#FDE68A" />
          <circle cx="12" cy="12" r="9" stroke="#64748B" strokeWidth="1.2" />
        </svg>
      );
    case 'waxing-gibbous':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#334155" />
          <path d="M12 3 A9 9 0 0 1 12 21 A4.6 9 0 0 1 12 3 Z" fill="#FDE68A" />
          <circle cx="15.2" cy="9.4" r="1.4" fill="#F5C542" opacity="0.45" />
          <circle cx="13.8" cy="15.2" r="1.8" fill="#F5C542" opacity="0.38" />
          <circle cx="12" cy="12" r="9" stroke="#64748B" strokeWidth="1.2" />
        </svg>
      );
    case 'full-moon':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#FDE68A" stroke="#D97706" strokeWidth="1.2" />
          <circle cx="9.2" cy="9.2" r="1.8" fill="#F5C542" opacity="0.48" />
          <circle cx="14.8" cy="10.2" r="1.3" fill="#F5C542" opacity="0.42" />
          <circle cx="12.4" cy="15.4" r="2.1" fill="#F5C542" opacity="0.36" />
        </svg>
      );
    case 'waning-gibbous':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#334155" />
          <path d="M12 3 A9 9 0 0 0 12 21 A4.6 9 0 0 0 12 3 Z" fill="#FDE68A" />
          <circle cx="8.8" cy="9.4" r="1.4" fill="#F5C542" opacity="0.45" />
          <circle cx="10.2" cy="15.2" r="1.8" fill="#F5C542" opacity="0.38" />
          <circle cx="12" cy="12" r="9" stroke="#64748B" strokeWidth="1.2" />
        </svg>
      );
    case 'last-quarter':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#334155" />
          <path d="M12 3 A9 9 0 0 0 12 21 L12 3 Z" fill="#FDE68A" />
          <circle cx="12" cy="12" r="9" stroke="#64748B" strokeWidth="1.2" />
        </svg>
      );
    case 'waning-crescent':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="#334155" />
          <path d="M12 3 A9 9 0 0 0 12 21 A4.6 9 0 0 1 12 3 Z" fill="#FDE68A" />
          <circle cx="12" cy="12" r="9" stroke="#64748B" strokeWidth="1.2" />
        </svg>
      );
  }
};
