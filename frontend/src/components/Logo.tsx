import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  variant?: 'default' | 'stamp' | 'blueprint';
  showTagline?: boolean;
}

const sizeStyles = {
  sm: {
    layout: 'flex-row items-center gap-2',
    mark: 'h-7 w-10',
    word: 'text-sm tracking-[0.22em]',
    underline: 'hidden',
    tagline: 'text-[9px] mt-0.5',
    stackAlign: 'items-start',
  },
  md: {
    layout: 'flex-col items-center gap-1',
    mark: 'h-10 w-14',
    word: 'text-xl tracking-[0.28em]',
    underline: 'w-16',
    tagline: 'text-[10px] mt-1',
    stackAlign: 'items-center',
  },
  lg: {
    layout: 'flex-col items-center gap-1.5',
    mark: 'h-14 w-20',
    word: 'text-3xl tracking-[0.32em]',
    underline: 'w-24',
    tagline: 'text-xs mt-1.5',
    stackAlign: 'items-center',
  },
  xl: {
    layout: 'flex-col items-center gap-2',
    mark: 'h-20 w-28',
    word: 'text-5xl tracking-[0.35em]',
    underline: 'w-32',
    tagline: 'text-sm mt-2',
    stackAlign: 'items-center',
  },
  hero: {
    layout: 'flex-col items-center gap-3',
    mark: 'h-24 w-36',
    word: 'text-6xl md:text-8xl tracking-[0.36em]',
    underline: 'w-44',
    tagline: 'text-base md:text-lg mt-3',
    stackAlign: 'items-center',
  },
} as const;

const variantClasses = {
  default: 'text-blueprint-navy',
  stamp: 'text-stamp-red',
  blueprint: 'text-blueprint-navy',
} as const;

function BrandMark({
  className = '',
  animated = false,
  style,
}: {
  className?: string;
  animated?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 180 118"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${animated ? 'animate-logo-reveal' : ''}`}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M18 24Q52 14 88 38V86Q52 64 18 74V24Z"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M162 24Q128 14 92 38V86Q128 64 162 74V24Z"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path d="M90 38V86" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M18 74Q54 64 90 86" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M162 74Q126 64 90 86" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />

      <path d="M34 40V67" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M34 58H75" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M34 49H75" stroke="#D9B45A" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M34 55C44 60 48 34 59 42C67 48 67 61 75 54"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <rect x="102" y="36" width="42" height="36" rx="1" stroke="#D9B45A" strokeWidth="2.5" />
      <path d="M116 36V72M130 36V72M102 48H144M102 60H144" stroke="#D9B45A" strokeWidth="2.5" />
      <rect x="126" y="35" width="18" height="18" stroke="currentColor" strokeWidth="2.5" />

      <circle cx="129" cy="63" r="19" fill="#F5F1E8" stroke="currentColor" strokeWidth="5" />
      <path d="M143 77L160 94" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <path d="M120 53C124 51 132 53 136 60" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M113 63C113 69 116 74 121 77" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M33 93C50 88 70 88 90 94C110 88 130 88 147 93" stroke="#D9B45A" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  variant = 'default',
  showTagline = false,
}) => {
  const style = sizeStyles[size];

  return (
    <div className={`inline-flex ${style.layout} ${className}`}>
      <BrandMark className={`${style.mark} ${variantClasses[variant]}`} />

      <div className={`flex flex-col ${style.stackAlign}`}>
        <span
          className={`
            font-condensed font-bold uppercase
            ${style.word}
            ${variantClasses[variant]}
            transition-all duration-300
            hover:opacity-85
          `}
          style={{
            fontFamily: "'IBM Plex Sans Condensed', 'Inter', sans-serif",
            fontWeight: 700,
          }}
        >
          ARKIVED
        </span>

        {size !== 'sm' && <span className={`mt-1 h-[2px] ${style.underline} bg-gold-stamp/90`} />}

        {showTagline && (
          <span
            className={`font-serif italic text-pencil-gray ${style.tagline}`}
          >
            Exam Preparation Archive
          </span>
        )}
      </div>
    </div>
  );
};

export const AnimatedLogo: React.FC<Omit<LogoProps, 'size'> & { delay?: number }> = ({
  className = '',
  variant = 'default',
  showTagline = true,
  delay = 0,
}) => {
  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <BrandMark
        className={`h-20 w-28 ${variantClasses[variant]} animate-logo-reveal`}
        animated
        style={{ animationDelay: `${delay}ms` }}
      />

      <div className="relative mt-1 overflow-hidden">
        <span
          className={`
            font-condensed font-bold uppercase
            text-5xl md:text-7xl
            tracking-[0.34em]
            ${variantClasses[variant]}
            inline-block
          `}
          style={{
            fontFamily: "'IBM Plex Sans Condensed', 'Inter', sans-serif",
            fontWeight: 700,
          }}
        >
          {'ARKIVED'.split('').map((letter, i) => (
            <span
              key={i}
              className="inline-block animate-letter-drop"
              style={{ animationDelay: `${delay + i * 80}ms` }}
            >
              {letter}
            </span>
          ))}
        </span>
      </div>

      <div
        className="mt-2 h-[2px] w-36 bg-gold-stamp animate-line-draw"
        style={{ animationDelay: `${delay + 550}ms` }}
      />

      {showTagline && (
        <span
          className="mt-3 font-serif text-xs uppercase tracking-[0.2em] text-pencil-gray animate-fade-in"
          style={{ animationDelay: `${delay + 760}ms` }}
        >
          Engineering Exam Archive
        </span>
      )}
    </div>
  );
};

export const StampLogo: React.FC<{ className?: string; rotated?: boolean }> = ({
  className = '',
  rotated = true,
}) => {
  return (
    <div
      className={`
        inline-flex items-center justify-center
        border-2 border-stamp-red rounded-sm
        px-4 py-2
        ${rotated ? 'transform -rotate-2' : ''}
        ${className}
      `}
    >
      <span
        className="font-condensed font-bold text-stamp-red uppercase text-sm tracking-[0.35em]"
        style={{
          fontFamily: "'IBM Plex Sans Condensed', sans-serif",
          fontWeight: 700,
        }}
      >
        ARKIVED
      </span>
    </div>
  );
};

export const BlueprintLogo: React.FC<{ className?: string; showDrawingNo?: boolean }> = ({
  className = '',
  showDrawingNo = true,
}) => {
  return (
    <div className={`relative inline-flex flex-col items-start ${className}`}>
      {showDrawingNo && (
        <div className="absolute -top-6 left-0 text-[10px] font-mono text-blueprint-navy/60 uppercase tracking-wider">
          DWG NO. ARK-2026-001
        </div>
      )}

      <BrandMark className="h-12 w-16 text-blueprint-navy" />
      <span
        className="font-condensed font-bold text-blueprint-navy uppercase text-xl tracking-[0.35em]"
        style={{
          fontFamily: "'IBM Plex Sans Condensed', sans-serif",
          fontWeight: 700,
        }}
      >
        ARKIVED
      </span>

      {showDrawingNo && (
        <div className="absolute -bottom-6 right-0 text-[10px] font-mono text-blueprint-navy/60 uppercase tracking-wider">
          SCALE 1:1
        </div>
      )}
    </div>
  );
};

export default Logo;
