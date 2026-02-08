// Stamp.tsx - Technical stamp graphics for Engineering Binder aesthetic

interface StampProps {
  variant: 'reviewed' | 'critical' | 'custom';
  text?: string;
  color?: string;
  rotation?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  animated?: boolean;
}

const sizeMap = {
  sm: { width: 80, height: 32, fontSize: 10 },
  md: { width: 100, height: 40, fontSize: 12 },
  lg: { width: 120, height: 48, fontSize: 14 },
};

const variantColors = {
  reviewed: '#1E3A5F', // blueprint-navy
  critical: '#C53030', // stamp-red
  custom: '#1E3A5F',
};

export default function Stamp({
  variant,
  text,
  color,
  rotation = -3,
  size = 'md',
  className = '',
  animated = true,
}: StampProps) {
  const displayText = text || (variant === 'reviewed' ? 'REVIEWED' : variant === 'critical' ? 'CRITICAL' : '');
  const displayColor = color || variantColors[variant];
  const dims = sizeMap[size];

  return (
    <div
      className={`stamp inline-block ${className}`}
      style={{
        transform: `rotate(${rotation}deg)`,
        '--stamp-rotation': `${rotation}deg`,
      } as React.CSSProperties}
    >
      <svg
        width={dims.width}
        height={dims.height}
        viewBox={`0 0 ${dims.width} ${dims.height}`}
        className={animated ? 'stamp-enter' : ''}
      >
        <rect
          x="2"
          y="2"
          width={dims.width - 4}
          height={dims.height - 4}
          fill="none"
          stroke={displayColor}
          strokeWidth="2"
          rx="2"
        />
        <text
          x={dims.width / 2}
          y={dims.height / 2 + dims.fontSize / 3}
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize={dims.fontSize}
          fontWeight="600"
          fill={displayColor}
          letterSpacing="0.1em"
        >
          {displayText}
        </text>
      </svg>
    </div>
  );
}

// Simpler text-based stamp for inline use
interface TextStampProps {
  children: React.ReactNode;
  color: 'red' | 'navy' | 'gray';
  rotation?: number;
  className?: string;
}

const colorClasses = {
  red: 'border-stamp-red text-stamp-red bg-stamp-red/5',
  navy: 'border-blueprint-navy text-blueprint-navy bg-blueprint-navy/5',
  gray: 'border-pencil-gray text-pencil-gray bg-pencil-gray/5',
};

export function TextStamp({ children, color, rotation = -3, className = '' }: TextStampProps) {
  return (
    <span
      className={`
        inline-block px-3 py-1.5 font-mono text-xs uppercase tracking-wider
        border-2 ${colorClasses[color]} ${className}
      `}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      {children}
    </span>
  );
}
