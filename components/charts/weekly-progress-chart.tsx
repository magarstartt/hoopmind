"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

export function WeeklyProgressChart({
  data
}: {
  data: Array<{ day: string; minutes: number; makes?: number }>;
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: -18, right: 8, top: 12, bottom: 0 }}>
          <defs>
            <linearGradient id="minutes" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff7a1a" stopOpacity={0.55} />
              <stop offset="95%" stopColor="#ff7a1a" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
          <XAxis dataKey="day" stroke="#9aa4b2" tickLine={false} axisLine={false} />
          <YAxis stroke="#9aa4b2" tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              background: "rgba(9, 11, 15, 0.94)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "12px",
              color: "#f8fafc"
            }}
          />
          <Area
            type="monotone"
            dataKey="minutes"
            stroke="#ff7a1a"
            strokeWidth={3}
            fill="url(#minutes)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
