import React, { useState, useEffect } from 'react';
import { cn } from '../lib/utils';

interface TimeEstimatePickerProps {
  value: string; // e.g. "1h 30m"
  onChange: (value: string) => void;
  label?: string;
  className?: string;
}

export const TimeEstimatePicker: React.FC<TimeEstimatePickerProps> = ({
  value,
  onChange,
  label,
  className
}) => {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  useEffect(() => {
    if (value) {
      const hMatch = value.match(/(\d+)h/);
      const mMatch = value.match(/(\d+)m/);
      setHours(hMatch ? parseInt(hMatch[1]) : 0);
      setMinutes(mMatch ? parseInt(mMatch[1]) : 0);
    } else {
      setHours(0);
      setMinutes(0);
    }
  }, [value]);

  const handleHoursChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const h = Math.max(0, parseInt(e.target.value) || 0);
    setHours(h);
    updateValue(h, minutes);
  };

  const handleMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const m = Math.min(59, Math.max(0, parseInt(e.target.value) || 0));
    setMinutes(m);
    updateValue(hours, m);
  };

  const updateValue = (h: number, m: number) => {
    let newValue = '';
    if (h > 0) newValue += `${h}h `;
    if (m > 0) newValue += `${m}m`;
    onChange(newValue.trim() || '0h');
  };

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && <label className="text-[10px] font-bold uppercase tracking-widest text-outline block">{label}</label>}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="number"
            min="0"
            value={hours}
            onChange={handleHoursChange}
            className="w-full bg-surface-container-highest/50 border border-outline-variant/30 rounded-xl pl-3 pr-7 py-2 text-sm font-bold text-on-surface focus:outline-none focus:border-primary/50 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-primary/70 uppercase select-none">h</span>
        </div>
        <div className="relative flex-1">
          <input
            type="number"
            min="0"
            max="59"
            value={minutes}
            onChange={handleMinutesChange}
            className="w-full bg-surface-container-highest/50 border border-outline-variant/30 rounded-xl pl-3 pr-7 py-2 text-sm font-bold text-on-surface focus:outline-none focus:border-primary/50 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-black text-primary/70 uppercase select-none">m</span>
        </div>
      </div>
    </div>
  );
};
