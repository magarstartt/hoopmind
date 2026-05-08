"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SkillBarChart({
  data
}: {
  data: Array<{ skill: string; score: number }>;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: -18, right: 8, top: 12, bottom: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
          <XAxis dataKey="skill" stroke="#9aa4b2" tickLine={false} axisLine={false} />
          <YAxis stroke="#9aa4b2" tickLine={false} axisLine={false} domain={[0, 100]} />
          <Tooltip
            contentStyle={{
              background: "rgba(9, 11, 15, 0.94)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "12px",
              color: "#f8fafc"
            }}
          />
          <Bar dataKey="score" radius={[8, 8, 0, 0]} fill="#31d5ff" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
