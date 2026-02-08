// TypeIcon.tsx - SVG icons for IBP types
import type { IBPTypeId } from '../../../data/ibpTypes';

interface TypeIconProps {
  typeId: IBPTypeId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: 16,
  md: 24,
  lg: 32,
  xl: 40,
};

export default function TypeIcon({ typeId, size = 'md', className = '' }: TypeIconProps) {
  const s = sizeMap[size];

  switch (typeId) {
    case 'type_1_reduction':
      // Downward steps - power reduction
      return (
        <svg
          width={s}
          height={s}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <path d="M12 5v14M5 12l7 7 7-7" />
          <path d="M8 8l4 4 4-4" opacity="0.5" />
        </svg>
      );

    case 'type_2_creation':
      // Swap arrows - algebraic creation
      return (
        <svg
          width={s}
          height={s}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <path d="M7 16V4M7 4L3 8M7 4l4 4" />
          <path d="M17 8v12m0 0 4-4m-4 4-4-4" />
        </svg>
      );

    case 'type_3_cyclic':
      // Circular arrow - cyclic/phoenix
      return (
        <svg
          width={s}
          height={s}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          <path d="M15 3v6h6" />
        </svg>
      );

    default:
      return null;
  }
}
