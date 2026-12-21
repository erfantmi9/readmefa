"use client";

/**
 * Heavy MDX components (interactive demos, Recharts charts) loaded only where they are used.
 * mdx-components.tsx is shared by every MDX page, so importing these directly would put all of them
 * (plus Recharts) into every chapter's bundle. Through dynamic(), a page only loads the chunks of the
 * components it actually renders; they are still server-rendered, so there is no layout shift.
 *
 * Charts go one step further: Recharts draws nothing on the server (ResponsiveContainer needs a measured
 * width), so server-rendering them only forced every chapter with a chart to download Recharts up front.
 * Instead the page gets an empty frame of the chart's exact size, and Recharts loads when the frame comes
 * within LOOKAHEAD of the viewport.
 */
import dynamic from "next/dynamic";
import { createElement, useEffect, useRef, useState, type ComponentProps, type ComponentType } from "react";
import { ChartShell, barHeight, LINE_HEIGHT, PIE_HEIGHT, RADAR_HEIGHT } from "./chartShell";
import type * as Charts from "./charts";

export const ReplicationDemo = dynamic(() => import("@/components/demos/ReplicationDemo").then((m) => m.ReplicationDemo));
export const ShardingDemo = dynamic(() => import("@/components/demos/ShardingDemo").then((m) => m.ShardingDemo));
export const LSMTreeDemo = dynamic(() => import("@/components/demos/LSMTreeDemo").then((m) => m.LSMTreeDemo));
export const PercentilesDemo = dynamic(() => import("@/components/demos/PercentilesDemo").then((m) => m.PercentilesDemo));
export const IsolationDemo = dynamic(() => import("@/components/demos/IsolationDemo").then((m) => m.IsolationDemo));
export const SeventyPercentDemo = dynamic(() => import("@/components/demos/SeventyPercentDemo").then((m) => m.SeventyPercentDemo));
export const PromptBuilder = dynamic(() => import("@/components/demos/PromptBuilder").then((m) => m.PromptBuilder));
export const TestPyramid = dynamic(() => import("@/components/demos/TestPyramid").then((m) => m.TestPyramid));
export const CareerLadder = dynamic(() => import("@/components/demos/CareerLadder").then((m) => m.CareerLadder));
export const BigORace = dynamic(() => import("@/components/demos/algo").then((m) => m.BigORace));
export const BinarySearchDemo = dynamic(() => import("@/components/demos/algo").then((m) => m.BinarySearchDemo));
export const SortingDemo = dynamic(() => import("@/components/demos/algo").then((m) => m.SortingDemo));
export const CallStackDemo = dynamic(() => import("@/components/demos/algo").then((m) => m.CallStackDemo));
export const HashTableDemo = dynamic(() => import("@/components/demos/algo").then((m) => m.HashTableDemo));
export const BSTDemo = dynamic(() => import("@/components/demos/algo").then((m) => m.BSTDemo));
export const GraphSearchDemo = dynamic(() => import("@/components/demos/algo").then((m) => m.GraphSearchDemo));
export const KnapsackDemo = dynamic(() => import("@/components/demos/algo").then((m) => m.KnapsackDemo));
export const KNNDemo = dynamic(() => import("@/components/demos/algo").then((m) => m.KNNDemo));
export const SamplingDemo = dynamic(() => import("@/components/demos/ai").then((m) => m.SamplingDemo));
export const RAGDemo = dynamic(() => import("@/components/demos/ai").then((m) => m.RAGDemo));
export const InferenceLatencyDemo = dynamic(() => import("@/components/demos/ai").then((m) => m.InferenceLatencyDemo));
type ChartsModule = typeof Charts;
type ChartName = "BarChart" | "LineChart" | "PieChart" | "RadarChart";

const LOOKAHEAD = "600px 0px";
let chartsModule: ChartsModule | null = null;
let chartsPromise: Promise<ChartsModule> | null = null;
const loadCharts = () => (chartsPromise ??= import("./charts").then((m) => (chartsModule = m)));

function lazyChart<N extends ChartName>(name: N, heightOf: (p: ComponentProps<ChartsModule[N]>) => number) {
  type P = ComponentProps<ChartsModule[N]>;
  function LazyChart(props: P) {
    const ref = useRef<HTMLElement>(null);
    // after the first chart on a page has loaded, later ones (or a remount) render at once
    const [mod, setMod] = useState<ChartsModule | null>(chartsModule);

    useEffect(() => {
      if (mod) return;
      const el = ref.current;
      if (!el) return;
      let live = true;
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          loadCharts().then((m) => live && setMod(m));
        },
        { rootMargin: LOOKAHEAD },
      );
      io.observe(el);
      return () => {
        live = false;
        io.disconnect();
      };
    }, [mod]);

    if (mod) {
      // the generic name keeps the props tied to the right chart; TS can't follow that through mod[name]
      return createElement(mod[name] as ComponentType<object>, props);
    }
    return <ChartShell ref={ref} title={props.title} caption={props.caption} height={heightOf(props)} />;
  }
  LazyChart.displayName = `Lazy${name}`;
  return LazyChart;
}

export const BarChart = lazyChart("BarChart", (p) => barHeight(p.data.length, p.series.length, p.horizontal ?? false));
export const LineChart = lazyChart("LineChart", () => LINE_HEIGHT);
export const PieChart = lazyChart("PieChart", () => PIE_HEIGHT);
export const RadarChart = lazyChart("RadarChart", () => RADAR_HEIGHT);
