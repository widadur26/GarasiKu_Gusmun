import React from 'react';
import { GarasiKuMark } from './Icons';

interface UnitBrandStampProps {
  compact?: boolean;
}

export function UnitBrandStamp({ compact = false }: UnitBrandStampProps) {
  return (
    <div
      className={`pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-xl bg-[#13264A]/82 backdrop-blur-md border border-white/20 shadow-md select-none ${
        compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
      }`}
      aria-label="Unit Resmi Gusmun"
    >
      <GarasiKuMark
        className={compact ? 'w-6 h-5 shrink-0' : 'w-7 h-6 shrink-0'}
        inverted
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight text-white leading-none ${
            compact ? 'text-[11px]' : 'text-[12px]'
          }`}
        >
          Gusmun
        </span>
        <span className="text-[7px] font-bold tracking-[0.06em] text-[#FF8A4C] uppercase mt-0.5 leading-none">
          CILACAP
        </span>
      </div>
    </div>
  );
}
