import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#003189','#2a5ab0','#5080c4','#8aaad9','#c5d4ee','#e8eef8','#f59e0b','#10b981','#ef4444','#8b5cf6','#ec4899','#06b6d4'];

interface Props {
  data: { name: string; value: number }[];
  height?: number;
  unit?: string;
  innerRadius?: number;
}

export default function CustomPieChart({ data, height = 280, unit = '', innerRadius = 50 }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%"
          innerRadius={innerRadius} outerRadius={innerRadius + 50} paddingAngle={2}>
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip formatter={(v: number) => [`${v}${unit}`, '']} />
        <Legend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 11 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
