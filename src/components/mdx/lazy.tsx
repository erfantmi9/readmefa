"use client";

/**
 * Heavy MDX components (interactive demos, Recharts charts) behind next/dynamic.
 * mdx-components.tsx is shared by every MDX page, so importing these directly would put all of them
 * (plus Recharts) into every chapter's bundle. Through dynamic(), a page only loads the chunks of the
 * components it actually renders; they are still server-rendered, so there is no layout shift.
 */
import dynamic from "next/dynamic";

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
export const BarChart = dynamic(() => import("@/components/mdx/charts").then((m) => m.BarChart));
export const LineChart = dynamic(() => import("@/components/mdx/charts").then((m) => m.LineChart));
export const PieChart = dynamic(() => import("@/components/mdx/charts").then((m) => m.PieChart));
export const RadarChart = dynamic(() => import("@/components/mdx/charts").then((m) => m.RadarChart));
