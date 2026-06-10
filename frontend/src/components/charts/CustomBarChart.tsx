import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

interface Props {
  data: { name: string; value: number }[];
  color?: string;
  height?: number;
  labelKey?: string;
  valueKey?: string;
  unit?: string;
  layout?: 'vertical' | 'horizontal';
}

const COLORS = ['#003189', '#2a5ab0', '#5080c4', '#8aaad9', '#c5d4ee'];

export default function CustomBarChart({
  data, color = '#003189', height = 260, unit = '', layout = 'horizontal',
}: Props) {
  if (layout === 'vertical') {
    return (
      <ResponsiveContainer width="100%" height={Math.max(height, data.length * 32 + 40)}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `${v}${unit}`} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={160} />
          <Tooltip formatter={(v: number) => [`${v}${unit}`, '']} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}${unit}`} />
        <Tooltip formatter={(v: number) => [`${v}${unit}`, '']} />
        <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
