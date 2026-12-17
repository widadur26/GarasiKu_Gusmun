import React from 'react';
import { GarasiKuMark } from './Icons';

interface UnitBrandStampProps {
  compact?: boolean;
}

export function UnitBrandStamp({ compact = false }: UnitBrandStampProps) {
  return (
    <div
      className="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 select-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
      aria-label="Unit Resmi Gusmun"
    >
      <GarasiKuMark
        className={compact ? 'w-7 h-6 shrink-0' : 'w-8 h-7 shrink-0'}
        inverted
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight text-white leading-none ${
            compact ? 'text-[12px]' : 'text-[13.5px]'
          }`}
        >
          Gusmun
        </span>
        <span className="text-[7.5px] font-bold tracking-[0.08em] text-[#FF8A4C] uppercase mt-0.5 leading-none">
          CILACAP
        </span>
      </div>
    </div>
  );
}
