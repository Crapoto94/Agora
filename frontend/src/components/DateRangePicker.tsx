import React from 'react';

interface Props {
  dateDebut: string;
  dateFin: string;
  onChange: (d: { dateDebut: string; dateFin: string }) => void;
  className?: string;
}

const PRESETS = [
  { label: 'Cette année', get: () => { const y = new Date().getFullYear(); return { dateDebut: `${y}-01-01`, dateFin: `${y}-12-31` }; } },
  { label: 'Année passée', get: () => { const y = new Date().getFullYear() - 1; return { dateDebut: `${y}-01-01`, dateFin: `${y}-12-31` }; } },
  { label: '3 dernières années', get: () => { const y = new Date().getFullYear(); return { dateDebut: `${y - 2}-01-01`, dateFin: `${y}-12-31` }; } },
  { label: 'Tout', get: () => ({ dateDebut: '2000-01-01', dateFin: '2030-12-31' }) },
];

export default function DateRangePicker({ dateDebut, dateFin, onChange, className = '' }: Props) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <input type="date" value={dateDebut} className="input" onChange={e => onChange({ dateDebut: e.target.value, dateFin })} />
      <span className="text-gray-400 text-sm">→</span>
      <input type="date" value={dateFin} className="input" onChange={e => onChange({ dateDebut, dateFin: e.target.value })} />
      <div className="flex gap-1">
        {PRESETS.map(p => (
          <button key={p.label} className="btn-secondary text-xs py-1.5" onClick={() => onChange(p.get())}>
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
