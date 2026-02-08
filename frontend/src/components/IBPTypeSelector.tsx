// frontend/src/components/IBPTypeSelector.tsx
import { IBP_TYPES, type IBPTypeId } from '../data/ibpTypes';

interface IBPTypeSelectorProps {
  activeType: IBPTypeId;
  onTypeChange: (typeId: IBPTypeId) => void;
}

export default function IBPTypeSelector({ activeType, onTypeChange }: IBPTypeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {(Object.entries(IBP_TYPES) as [IBPTypeId, typeof IBP_TYPES[IBPTypeId]][]).map(([id, type]) => (
        <button
          key={id}
          onClick={() => onTypeChange(id)}
          className={`
            px-4 py-2 font-condensed text-xs uppercase tracking-widest
            border-2 transition-all duration-200
            ${activeType === id
              ? `${type.borderColor} ${type.color} ${type.bgColor}`
              : 'border-pencil-gray/30 text-pencil-gray hover:border-pencil-gray'
            }
          `}
        >
          {type.shortName}
        </button>
      ))}
    </div>
  );
}
