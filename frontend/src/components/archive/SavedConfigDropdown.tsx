/**
 * Saved Config Dropdown Component
 *
 * Allows users to load previously saved custom midterm configurations.
 * Features a dropdown trigger that shows only when configs exist,
 * with options to load or delete each saved config.
 */

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Trash2, Clock, Settings2 } from 'lucide-react';
import type { SavedMidtermConfig } from '../../types/midterm';
import { loadCustomConfigs, deleteCustomConfig } from '../../lib/midtermStorage';

interface SavedConfigDropdownProps {
  onSelectConfig: (config: SavedMidtermConfig) => void;
  onConfigsChange?: (configs: SavedMidtermConfig[]) => void;
}

export function SavedConfigDropdown({ onSelectConfig, onConfigsChange }: SavedConfigDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [configs, setConfigs] = useState<SavedMidtermConfig[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load configs on mount and when dropdown opens
  useEffect(() => {
    const loaded = loadCustomConfigs();
    setConfigs(loaded);
    onConfigsChange?.(loaded);
  }, [onConfigsChange]);

  useEffect(() => {
    if (!isOpen) return;
    const loaded = loadCustomConfigs();
    setConfigs(loaded);
    onConfigsChange?.(loaded);
  }, [isOpen, onConfigsChange]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteCustomConfig(id);
    const updated = loadCustomConfigs();
    setConfigs(updated);
    onConfigsChange?.(updated);
  };

  const handleSelect = (config: SavedMidtermConfig) => {
    onSelectConfig(config);
    setIsOpen(false);
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={configs.length === 0}
        className={`
          flex items-center gap-2 px-4 py-2 rounded font-mono text-sm
          transition-all duration-200 ease-out
          ${isOpen
            ? 'bg-blueprint-navy text-paper-cream'
            : 'bg-transparent border-2 border-pencil-gray/30 text-ink-black hover:border-blueprint-navy/50 hover:bg-blueprint-navy/5'
          }
          ${configs.length === 0 ? 'opacity-50 cursor-not-allowed hover:bg-transparent hover:border-pencil-gray/30' : ''}
        `}
      >
        <Settings2 className="w-4 h-4" />
        <span>{configs.length > 0 ? 'Saved Configs' : 'No Saved Configs'}</span>
        {configs.length > 0 && (
          <span className="ml-1 px-1.5 py-0.5 text-xs bg-stamp-red text-paper-cream rounded">
            {configs.length}
          </span>
        )}
        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-paper-cream border border-pencil-gray/20 rounded-lg shadow-lg z-50 animate-mode-enter">
          <div className="p-3 border-b border-pencil-gray/10">
            <h3 className="font-serif text-lg font-semibold text-ink-black">Saved Configurations</h3>
            <p className="text-sm text-pencil-gray">Load or manage your custom exam setups</p>
          </div>

          {configs.length === 0 ? (
            <div className="p-6 text-center">
              <Settings2 className="w-8 h-8 mx-auto mb-2 text-pencil-gray/50" />
              <p className="text-pencil-gray text-sm">No saved configurations yet</p>
              <p className="text-pencil-gray/70 text-xs mt-1">
                Create a custom exam to save your settings
              </p>
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-1">
              {configs.map((config) => (
                <li
                  key={config.id}
                  onClick={() => handleSelect(config)}
                  className="
                    px-4 py-3 mx-2 rounded cursor-pointer
                    hover:bg-paper-aged transition-colors duration-150
                    border-b border-pencil-gray/5 last:border-0
                  "
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-ink-black truncate">
                        {config.name || 'Untitled Config'}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-pencil-gray">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(config.savedAt)}
                        </span>
                        <span>•</span>
                        <span>{config.questionCount} questions</span>
                        <span>•</span>
                        <span className="text-stamp-red font-medium">{config.creditCost} CR</span>
                      </div>
                      {config.description && (
                        <p className="text-xs text-pencil-gray/70 mt-1 truncate">
                          {config.description}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={(e) => handleDelete(e, config.id)}
                      className="
                        p-1.5 rounded text-pencil-gray/50
                        hover:text-stamp-red hover:bg-stamp-red/10
                        transition-colors duration-150
                      "
                      title="Delete configuration"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export type { SavedConfigDropdownProps };
