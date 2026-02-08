// frontend/src/components/ManipulationToolbox.tsx
import { Wrench, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface ManipulationToolboxProps {
  tools: string[];
}

export default function ManipulationToolbox({ tools }: ManipulationToolboxProps) {
  const [expanded, setExpanded] = useState(false);

  const toolDetails: Record<string, { title: string; description: string; example: string }> = {
    'Separating Numerator: (A+B)/C -> A/C + B/C': {
      title: 'Separating Numerator',
      description: 'Splits complex fractions into simpler, integrable parts',
      example: '(x² + x + 1) / (x + 1) → x + 1/(x + 1)',
    },
    'Long Division: If degree top ≥ degree bottom': {
      title: 'Long Division',
      description: 'Use when numerator degree ≥ denominator degree',
      example: '(x³ + 2x) / (x² + 1) → x + (x - x) / (x² + 1)',
    },
    '+1/-1 Trick: x²/(1+x²) -> (x²+1-1)/(1+x²)': {
      title: '+1/-1 Trick',
      description: 'Add and subtract same term to simplify',
      example: 'Simplifies to: 1 - 1/(1 + x²)',
    },
    'Completing the Square: For roots like √(x²-4x+5)': {
      title: 'Completing the Square',
      description: 'Transform quadratic under root to trig-ready form',
      example: '√((x - 2)² + 1) → trig substitution ready',
    },
  };

  return (
    <div className="index-card p-4 mb-6">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between text-left mb-3"
      >
        <div className="flex items-center gap-2">
          <Wrench className="w-4 h-4 text-blueprint-navy" />
          <h3 className="font-condensed text-xs uppercase tracking-widest text-blueprint-navy">
            Manipulation Toolbox
          </h3>
        </div>
        {expanded ? <ChevronDown className="w-4 h-4 text-pencil-gray" /> : <ChevronRight className="w-4 h-4 text-pencil-gray" />}
      </button>

      {expanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tools.map((toolKey, idx) => {
            const detail = toolDetails[toolKey] || { title: toolKey, description: '', example: '' };
            return (
              <div key={idx} className="p-3 bg-white border border-pencil-gray/30 rounded">
                <p className="font-condensed text-xs uppercase text-blueprint-navy mb-1">
                  {detail.title}
                </p>
                <p className="font-sans text-xs text-pencil-gray mb-2">
                  {detail.description}
                </p>
                {detail.example && (
                  <code className="block font-mono text-xs bg-paper-cream px-2 py-1 rounded">
                    {detail.example}
                  </code>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
