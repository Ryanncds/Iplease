import { useId, type CSSProperties } from 'react';

/**
 * Interruptor único do gorro natalino da iPlease®.
 * Para desativar após as festas, basta mudar para `false`.
 */
// Exibe o gorro sazonal automaticamente apenas em dezembro (mês 11 no JS, 0-indexado)
export const HOLIDAY_MODE = new Date().getMonth() === 11;

/**
 * Gorro de Natal vetorial minimalista encaixado sobre o "e" da logo iPlease,
 * inspirado na foto oficial de perfil @ipleaseoficial.
 */
export function HolidaySantaHat({
  className = '',
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  const uid = useId();

  if (!HOLIDAY_MODE) return null;

  const redId = `iplease-hat-red-${uid}`;
  const furId = `iplease-hat-fur-${uid}`;

  return (
    <svg
      viewBox="6 7 56 36"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={style}
    >
      <defs>
        <linearGradient id={redId} x1="12" y1="6" x2="48" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E12D39" />
          <stop offset="65%" stopColor="#C81E2B" />
          <stop offset="100%" stopColor="#9B1520" />
        </linearGradient>
        <linearGradient id={furId} x1="8" y1="34" x2="50" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E9ECEF" />
        </linearGradient>
      </defs>

      {/* Corpo do gorro */}
      <path
        d="M11 35C14 17 27 6 42 10C49 12 54 19 56 26C48 22 43 22 39 24C42 28 45 32 47 36L11 35Z"
        fill={`url(#${redId})`}
      />
      {/* Brilho sutil de tecido */}
      <path
        d="M18 28C21 17 30 11 40 13"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Barra branca da base */}
      <rect
        x="7.5"
        y="32.5"
        width="41.5"
        height="8.5"
        rx="4.25"
        fill={`url(#${furId})`}
        stroke="rgba(15,23,42,0.10)"
        strokeWidth="0.9"
      />
      {/* Pompom lateral */}
      <circle
        cx="55.5"
        cy="27"
        r="5.5"
        fill={`url(#${furId})`}
        stroke="rgba(15,23,42,0.10)"
        strokeWidth="0.9"
      />
    </svg>
  );
}
