"use client";

import {
  ResponsiveContainer,
  BarChart as RBarChart,
  Bar,
  LineChart as RLineChart,
  Line,
  PieChart as RPieChart,
  Pie,
  Cell,
  RadarChart as RRadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import type { ReactNode } from "react";
import { motion } from "motion/react";
import { fa } from "@/lib/fa";
import { PALETTE, FIGURE_CLASS, ShellInner, barHeight, LINE_HEIGHT, PIE_HEIGHT, RADAR_HEIGHT } from "./chartShell";

export { PALETTE };

type Series = { key: string; label?: string; color?: string };
type Row = Record<string, string | number>;

const axisStyle = { fontSize: 12, fill: "var(--muted)" };
const tooltipStyle = {
  contentStyle: {
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 12,
    direction: "rtl" as const,
    color: "var(--ink)",
  },
  labelStyle: { fontWeight: 700, color: "var(--ink)" },
  cursor: { fill: "var(--accent-soft)" },
};

function Frame({ title, caption, children, height = LINE_HEIGHT }: { title?: string; caption?: string; children: ReactNode; height?: number }) {
  return (
    <motion.figure
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
      className={FIGURE_CLASS}
    >
      <ShellInner title={title} caption={caption} height={height}>
        <ResponsiveContainer width="100%" height="100%">
          {children as React.ReactElement}
        </ResponsiveContainer>
      </ShellInner>
    </motion.figure>
  );
}

const fmt = (unit?: string) => (v: unknown) => (typeof v === "number" ? `${fa(v.toLocaleString("en-US"))}${unit ? ` ${unit}` : ""}` : String(v));

export function BarChart({
  title,
  caption,
  data,
  series,
  xKey = "name",
  unit,
  horizontal = false,
  stacked = false,
}: {
  title?: string;
  caption?: string;
  data: Row[];
  series: Series[];
  xKey?: string;
  unit?: string;
  horizontal?: boolean;
  stacked?: boolean;
}) {
  const height = barHeight(data.length, series.length, horizontal);
  return (
    <Frame title={title} caption={caption} height={height}>
      <RBarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 8, right: 16, left: horizontal ? 24 : 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
        {horizontal ? (
          <>
            <XAxis type="number" tick={axisStyle} tickFormatter={fmt()} stroke="var(--line)" />
            <YAxis type="category" dataKey={xKey} tick={axisStyle} width={130} stroke="var(--line)" />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} tick={axisStyle} stroke="var(--line)" interval={0} />
            <YAxis tick={axisStyle} tickFormatter={fmt()} stroke="var(--line)" />
          </>
        )}
        <Tooltip {...tooltipStyle} formatter={fmt(unit)} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 13 }} />}
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label ?? s.key}
            fill={s.color ?? PALETTE[i % PALETTE.length]}
            radius={horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]}
            stackId={stacked ? "s" : undefined}
            animationDuration={900}
          />
        ))}
      </RBarChart>
    </Frame>
  );
}

export function LineChart({
  title,
  caption,
  data,
  series,
  xKey = "x",
  unit,
}: {
  title?: string;
  caption?: string;
  data: Row[];
  series: Series[];
  xKey?: string;
  unit?: string;
}) {
  return (
    <Frame title={title} caption={caption}>
      <RLineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
        <XAxis dataKey={xKey} tick={axisStyle} stroke="var(--line)" />
        <YAxis tick={axisStyle} tickFormatter={fmt()} stroke="var(--line)" />
        <Tooltip {...tooltipStyle} cursor={{ stroke: "var(--line)" }} formatter={fmt(unit)} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: 13 }} />}
        {series.map((s, i) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label ?? s.key}
            stroke={s.color ?? PALETTE[i % PALETTE.length]}
            strokeWidth={2.5}
            dot={{ r: 3 }}
            activeDot={{ r: 6 }}
            animationDuration={1200}
          />
        ))}
      </RLineChart>
    </Frame>
  );
}

export function PieChart({ title, caption, data, unit }: { title?: string; caption?: string; data: { name: string; value: number; color?: string }[]; unit?: string }) {
  return (
    <Frame title={title} caption={caption} height={PIE_HEIGHT}>
      <RPieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius="45%"
          outerRadius="78%"
          paddingAngle={2}
          label={({ name, percent }) => `${name} ${fa(Math.round((percent ?? 0) * 100))}٪`}
          animationDuration={900}
        >
          {data.map((d, i) => (
            <Cell key={i} fill={d.color ?? PALETTE[i % PALETTE.length]} stroke="var(--surface)" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip {...tooltipStyle} formatter={fmt(unit)} />
      </RPieChart>
    </Frame>
  );
}

export function RadarChart({ title, caption, data, series, max }: { title?: string; caption?: string; data: Row[]; series: Series[]; max?: number }) {
  return (
    <Frame title={title} caption={caption} height={RADAR_HEIGHT}>
      <RRadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--line)" />
        <PolarAngleAxis dataKey="axis" tick={{ ...axisStyle, fill: "var(--ink)" }} />
        <PolarRadiusAxis tick={false} axisLine={false} domain={[0, max ?? "auto"]} />
        {series.map((s, i) => {
          const c = s.color ?? PALETTE[i % PALETTE.length];
          return <Radar key={s.key} dataKey={s.key} name={s.label ?? s.key} stroke={c} fill={c} fillOpacity={0.2} strokeWidth={2} animationDuration={900} />;
        })}
        <Legend wrapperStyle={{ fontSize: 13 }} />
        <Tooltip {...tooltipStyle} />
      </RRadarChart>
    </Frame>
  );
}
