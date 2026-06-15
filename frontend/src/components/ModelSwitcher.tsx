// frontend/src/components/ModelSwitcher.tsx
import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Zap } from 'lucide-react';
import type { ModelId } from '../types';
import { MODEL_OPTIONS } from '../types';

interface Props {
  model: ModelId;
  onChange: (model: ModelId) => void;
  disabled?: boolean;
}

export function ModelSwitcher({ model, onChange, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current = MODEL_OPTIONS.find((m) => m.id === model)!;

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => !disabled && setOpen((o) => !o)}
        disabled={disabled}
        className={[
          'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium',
          'border border-surface-border bg-surface-raised',
          'text-ink-secondary hover:text-ink-primary hover:border-accent/40',
          'transition-colors duration-150',
          disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
        ].join(' ')}
      >
        <Zap size={13} className="text-accent" />
        <span>{current.label}</span>
        <ChevronDown
          size={13}
          className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute bottom-full mb-2 left-0 z-50 min-w-[180px] animate-fade-in">
          <div className="rounded-xl border border-surface-border bg-surface-raised shadow-xl overflow-hidden">
            {MODEL_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                className={[
                  'w-full text-left px-4 py-2.5 text-sm transition-colors duration-100',
                  opt.id === model
                    ? 'text-accent bg-accent-glow font-medium'
                    : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-hover',
                ].join(' ')}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
