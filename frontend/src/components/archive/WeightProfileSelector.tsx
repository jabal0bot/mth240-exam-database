/**
 * WeightProfileSelector.tsx - Weight distribution profile selector
 *
 * Allows users to select from three predefined weight profiles:
 * - Recent Focus: Prioritizes recent exam questions
 * - Balanced Coverage: Even distribution across topics
 * - Challenge Mode: Emphasizes difficult questions
 *
 * Features visual bar representation and manual fine-tuning option.
 */

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { WeightFactors } from '../../types/midterm';

interface WeightProfileSelectorProps {
  value: WeightFactors;
  onChange: (weights: WeightFactors) => void;
}

interface WeightProfile {
  id: string;
  name: string;
  description: string;
  weights: WeightFactors;
}

// Predefined weight profiles
const PROFILES: WeightProfile[] = [
  {
    id: 'recent',
    name: 'Recent Focus',
    description: 'Prioritizes questions from recent exams (2024-2025)',
    weights: {
      recency: 50,
      coverage: 30,
      difficulty: 20,
      repetition: 0,
    },
  },
  {
    id: 'balanced',
    name: 'Balanced Coverage',
    description: 'Even distribution across all topics and techniques',
    weights: {
      recency: 20,
      coverage: 50,
      difficulty: 30,
      repetition: 0,
    },
  },
  {
    id: 'challenge',
    name: 'Challenge Mode',
    description: 'Emphasizes harder questions for advanced practice',
    weights: {
      recency: 10,
      coverage: 20,
      difficulty: 70,
      repetition: 0,
    },
  },
];

// Color mapping for weight bars
const weightColors = {
  recency: 'bg-blueprint-navy',
  coverage: 'bg-green-500',
  difficulty: 'bg-yellow-500',
};

// Label mapping
const weightLabels: Record<keyof Omit<WeightFactors, 'repetition'>, string> = {
  recency: 'Recency',
  coverage: 'Coverage',
  difficulty: 'Difficulty',
};

export default function WeightProfileSelector({
  value,
  onChange,
}: WeightProfileSelectorProps) {
  const [showManualControls, setShowManualControls] = useState(false);

  // Determine which profile (if any) matches current weights
  const getActiveProfileId = (): string | null => {
    for (const profile of PROFILES) {
      const matches =
        Math.abs(profile.weights.recency - value.recency) < 5 &&
        Math.abs(profile.weights.coverage - value.coverage) < 5 &&
        Math.abs(profile.weights.difficulty - value.difficulty) < 5;
      if (matches) return profile.id;
    }
    return null;
  };

  const activeProfileId = getActiveProfileId();

  const handleProfileSelect = (profile: WeightProfile) => {
    onChange({ ...profile.weights });
  };

  const handleManualChange = (key: keyof WeightFactors, newValue: number) => {
    onChange({
      ...value,
      [key]: newValue,
    });
  };

  return (
    <div className="bg-paper-cream border border-pencil-gray/20 rounded p-6">
      {/* Section Label */}
      <h4 className="font-condensed text-xs uppercase tracking-wide text-pencil-gray mb-4">
        Weight Distribution
      </h4>

      {/* Profile Options */}
      <div className="space-y-4">
        {PROFILES.map((profile) => {
          const isActive = activeProfileId === profile.id;

          return (
            <button
              key={profile.id}
              onClick={() => handleProfileSelect(profile)}
              className={`
                w-full text-left p-4 rounded border-2 transition-all duration-200
                ${isActive
                  ? 'border-blueprint-navy bg-blueprint-navy/5'
                  : 'border-pencil-gray/20 hover:border-pencil-gray/40 hover:bg-paper-aged/30'
                }
              `}
            >
              <div className="flex items-start gap-3">
                {/* Radio indicator */}
                <div
                  className={`
                    w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5
                    flex items-center justify-center
                    ${isActive ? 'border-blueprint-navy' : 'border-pencil-gray/40'}
                  `}
                >
                  {isActive && (
                    <div className="w-2 h-2 rounded-full bg-blueprint-navy" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Profile name */}
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-serif text-base font-semibold text-ink-black">
                      {profile.name}
                    </span>
                    {isActive && (
                      <span className="font-mono text-xs text-blueprint-navy">
                        selected
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="font-sans text-sm text-pencil-gray mb-3">
                    {profile.description}
                  </p>

                  {/* Visual bar representation */}
                  <div className="space-y-1.5">
                    {(Object.keys(weightLabels) as Array<keyof typeof weightLabels>).map((key) => {
                      const percentage = profile.weights[key];
                      return (
                        <div key={key} className="flex items-center gap-2">
                          <span className="font-mono text-xs text-pencil-gray w-16">
                            {weightLabels[key]}
                          </span>
                          <div className="flex-1 h-1.5 bg-paper-aged rounded-full overflow-hidden">
                            <div
                              className={`h-full ${weightColors[key]} transition-all duration-300`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs text-pencil-gray w-8 text-right">
                            {percentage}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fine-tune toggle */}
      <button
        onClick={() => setShowManualControls(!showManualControls)}
        className="
          mt-4 w-full flex items-center justify-center gap-2
          font-condensed text-sm uppercase tracking-wide
          py-2 px-4 rounded border border-pencil-gray/30
          text-pencil-gray hover:text-blueprint-navy hover:border-blueprint-navy/50
          transition-all duration-200
        "
      >
        {showManualControls ? (
          <>
            <ChevronUp className="w-4 h-4" />
            Hide manual controls
          </>
        ) : (
          <>
            <ChevronDown className="w-4 h-4" />
            Fine-tune manually
          </>
        )}
      </button>

      {/* Manual fine-tuning controls */}
      {showManualControls && (
        <div className="mt-4 pt-4 border-t border-pencil-gray/20 space-y-4">
          <p className="font-sans text-sm text-pencil-gray mb-3">
            Adjust weights manually. Values will be normalized to sum to 100%.
          </p>

          {(Object.keys(weightLabels) as Array<keyof typeof weightLabels>).map((key) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm text-ink-black">
                  {weightLabels[key]}
                </span>
                <span className="font-mono text-sm text-blueprint-navy">
                  {value[key]}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={value[key]}
                onChange={(e) => handleManualChange(key, parseInt(e.target.value, 10))}
                className="
                  w-full h-2 bg-paper-aged rounded-full appearance-none cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-4
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:rounded-full
                  [&::-webkit-slider-thumb]:bg-blueprint-navy
                  [&::-webkit-slider-thumb]:transition-transform
                  [&::-webkit-slider-thumb]:hover:scale-110
                "
              />
            </div>
          ))}

          {/* Current distribution visualization */}
          <div className="mt-4 p-3 bg-paper-aged/50 rounded">
            <p className="font-condensed text-xs uppercase tracking-wide text-pencil-gray mb-2">
              Current Distribution
            </p>
            <div className="flex h-3 rounded-full overflow-hidden">
              <div
                className={`${weightColors.recency} transition-all duration-300`}
                style={{ width: `${value.recency}%` }}
              />
              <div
                className={`${weightColors.coverage} transition-all duration-300`}
                style={{ width: `${value.coverage}%` }}
              />
              <div
                className={`${weightColors.difficulty} transition-all duration-300`}
                style={{ width: `${value.difficulty}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blueprint-navy" />
                <span className="font-mono text-pencil-gray">Recency</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                <span className="font-mono text-pencil-gray">Coverage</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-yellow-500" />
                <span className="font-mono text-pencil-gray">Difficulty</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export type { WeightProfileSelectorProps };
