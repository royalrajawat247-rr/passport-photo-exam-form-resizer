import React from 'react';

interface SlidingToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel?: string;
}

export const SlidingToggle: React.FC<SlidingToggleProps> = ({
  checked,
  onChange,
  ariaLabel,
}) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 overflow-hidden transition-all duration-200 focus:outline-none ${
        checked
          ? 'border-amber-400/60 bg-gradient-to-r from-[#f97316] to-[#ea580c] shadow-[inset_0_1px_3px_rgba(0,0,0,0.35),0_0_12px_rgba(249,115,22,0.45)]'
          : 'border-white/15 bg-slate-800/90 shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-[0_2px_5px_rgba(0,0,0,0.45)] transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
};
