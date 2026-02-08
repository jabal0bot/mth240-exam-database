import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  variant?: 'default' | 'stamp' | 'blueprint';
  showTagline?: boolean;
}

const sizeClasses = {
  sm: 'text-lg tracking-[0.3em]',
  md: 'text-2xl tracking-[0.35em]',
  lg: 'text-4xl tracking-[0.4em]',
  xl: 'text-6xl tracking-[0.45em]',
  hero: 'text-8xl md:text-9xl tracking-[0.5em]',
};

const variantClasses = {
  default: 'text-ink-black',
  stamp: 'text-stamp-red',
  blueprint: 'text-blueprint-navy',
};

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  variant = 'default',
  showTagline = false,
}) => {
  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <span
        className={`
          font-condensed font-bold uppercase
          ${sizeClasses[size]}
          ${variantClasses[variant]}
          transition-all duration-300
          hover:tracking-[0.55em]
        `}
        style={{
          fontFamily: "'IBM Plex Sans Condensed', 'Inter', sans-serif",
          fontWeight: 700,
        }}
      >
        ARKIVED
      </span>
      {showTagline && (
        <span
          className={`
            font-serif italic text-pencil-gray
            ${size === 'hero' ? 'text-lg md:text-xl mt-4' : ''}
            ${size === 'xl' ? 'text-base mt-3' : ''}
            ${size === 'lg' ? 'text-sm mt-2' : ''}
            ${size === 'md' ? 'text-xs mt-1.5' : ''}
            ${size === 'sm' ? 'text-[10px] mt-1' : ''}
            tracking-wider
          `}
        >
          Exam Preparation Archive
        </span>
      )}
    </div>
  );
};

// Animated version for hero sections
export const AnimatedLogo: React.FC<Omit<LogoProps, 'size'> & { delay?: number }> = ({
  className = '',
  variant = 'default',
  showTagline = true,
  delay = 0,
}) => {
  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <div className="relative overflow-hidden">
        <span
          className={`
            font-condensed font-bold uppercase
            text-7xl md:text-8xl lg:text-9xl
            tracking-[0.5em]
            ${variantClasses[variant]}
            inline-block
            animate-logo-reveal
          `}
          style={{
            fontFamily: "'IBM Plex Sans Condensed', 'Inter', sans-serif",
            fontWeight: 700,
            animationDelay: `${delay}ms`,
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
        {/* Architectural accent line */}
        <div
          className={`
            absolute bottom-0 left-0 h-[2px] bg-current
            ${variantClasses[variant]}
            animate-line-draw
          `}
          style={{ animationDelay: `${delay + 600}ms` }}
        />
      </div>

      {showTagline && (
        <span
          className={`
            font-serif italic text-pencil-gray
            text-base md:text-lg mt-4 md:mt-6
            tracking-[0.2em] uppercase text-xs
            animate-fade-in
          `}
          style={{ animationDelay: `${delay + 800}ms` }}
        >
          Engineering Exam Archive
        </span>
      )}

      {/* Technical drawing corner marks */}
      <div
        className="absolute -top-4 -left-4 w-6 h-6 border-l-2 border-t-2 border-current opacity-40"
        style={{ animationDelay: `${delay + 1000}ms` }}
      />
      <div
        className="absolute -top-4 -right-4 w-6 h-6 border-r-2 border-t-2 border-current opacity-40"
        style={{ animationDelay: `${delay + 1000}ms` }}
      />
      <div
        className="absolute -bottom-4 -left-4 w-6 h-6 border-l-2 border-b-2 border-current opacity-40"
        style={{ animationDelay: `${delay + 1000}ms` }}
      />
      <div
        className="absolute -bottom-4 -right-4 w-6 h-6 border-r-2 border-b-2 border-current opacity-40"
        style={{ animationDelay: `${delay + 1000}ms` }}
      />
    </div>
  );
};

// Stamp variant for cards/official marks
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
        className="font-condensed font-bold text-stamp-red uppercase text-sm tracking-[0.4em]"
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

// Blueprint variant for technical contexts
export const BlueprintLogo: React.FC<{ className?: string; showDrawingNo?: boolean }> = ({
  className = '',
  showDrawingNo = true,
}) => {
  return (
    <div className={`relative ${className}`}>
      {/* Drawing number */}
      {showDrawingNo && (
        <div className="absolute -top-6 left-0 text-[10px] font-mono text-blueprint-navy/60 uppercase tracking-wider">
          DWG NO. ARK-2025-001
        </div>
      )}

      {/* Main logo */}
      <span
        className="font-condensed font-bold text-blueprint-navy uppercase text-2xl tracking-[0.45em]"
        style={{
          fontFamily: "'IBM Plex Sans Condensed', sans-serif",
          fontWeight: 700,
        }}
      >
        ARKIVED
      </span>

      {/* Corner brackets */}
      <div className="absolute -bottom-2 -left-2 w-3 h-3 border-l border-b border-blueprint-navy/40" />
      <div className="absolute -bottom-2 -right-2 w-3 h-3 border-r border-b border-blueprint-navy/40" />

      {/* Scale indicator */}
      {showDrawingNo && (
        <div className="absolute -bottom-6 right-0 text-[10px] font-mono text-blueprint-navy/60 uppercase tracking-wider">
          SCALE 1:1
        </div>
      )}
    </div>
  );
};

export default Logo;
