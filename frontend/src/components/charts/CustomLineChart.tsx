import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

interface Series { key: string; label: string; color: string }
interface Props {
  data: Record<string, any>[];
  series: Series[];
  height?: number;
  unit?: string;
}

export default function CustomLineChart({ data, series, height = 260, unit = '' }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}${unit}`} />
        <Tooltip formatter={(v: number, name: string) => [`${v}${unit}`, name]} />
        {series.length > 1 && <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 11 }} />}
        {series.map(s => (
          <Line key={s.key} dataKey={s.key} name={s.label} stroke={s.color}
            strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
