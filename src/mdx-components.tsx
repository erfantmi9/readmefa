import type { MDXComponents } from "mdx/types";
import { Callout, KeyIdea, Analogy, Example, Term, Table } from "@/components/mdx/blocks";
import { Steps, Compare, Timeline, CardGrid, Flow, Layers } from "@/components/mdx/structure";
import { Mermaid } from "@/components/mdx/Mermaid";
import { BarChart, LineChart, PieChart, RadarChart } from "@/components/mdx/charts";
import { Quiz, Flashcards } from "@/components/mdx/review";
import { ReplicationDemo } from "@/components/demos/ReplicationDemo";
import { ShardingDemo } from "@/components/demos/ShardingDemo";
import { LSMTreeDemo } from "@/components/demos/LSMTreeDemo";
import { PercentilesDemo } from "@/components/demos/PercentilesDemo";
import { IsolationDemo } from "@/components/demos/IsolationDemo";
import { SeventyPercentDemo } from "@/components/demos/SeventyPercentDemo";
import { PromptBuilder } from "@/components/demos/PromptBuilder";
import { TestPyramid } from "@/components/demos/TestPyramid";
import { CareerLadder } from "@/components/demos/CareerLadder";
import { BigORace, BinarySearchDemo, SortingDemo, CallStackDemo, HashTableDemo, BSTDemo, GraphSearchDemo, KnapsackDemo, KNNDemo } from "@/components/demos/algo";
import { SamplingDemo, RAGDemo, InferenceLatencyDemo } from "@/components/demos/ai";

const components: MDXComponents = {
  Callout,
  KeyIdea,
  Analogy,
  Example,
  Term,
  Table,
  Steps,
  Compare,
  Timeline,
  CardGrid,
  Flow,
  Layers,
  Mermaid,
  BarChart,
  LineChart,
  PieChart,
  RadarChart,
  Quiz,
  Flashcards,
  ReplicationDemo,
  ShardingDemo,
  LSMTreeDemo,
  PercentilesDemo,
  IsolationDemo,
  SeventyPercentDemo,
  PromptBuilder,
  TestPyramid,
  CareerLadder,
  BigORace,
  BinarySearchDemo,
  SortingDemo,
  CallStackDemo,
  HashTableDemo,
  BSTDemo,
  GraphSearchDemo,
  KnapsackDemo,
  KNNDemo,
  SamplingDemo,
  RAGDemo,
  InferenceLatencyDemo,
  table: (props) => (
    <div className="not-prose-wrap my-6 overflow-x-auto">
      <table {...props} />
    </div>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
