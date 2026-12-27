import type { MDXComponents } from "mdx/types";
import { Callout, KeyIdea, Analogy, Example, Term, Table } from "@/components/mdx/blocks";
import { Steps, Compare, Timeline, CardGrid, Flow, Layers } from "@/components/mdx/structure";
import { BookmarkButton } from "@/components/Bookmarks";
import { Mermaid } from "@/components/mdx/Mermaid";
import { Quiz, Flashcards } from "@/components/mdx/review";
import {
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
  BarChart,
  LineChart,
  PieChart,
  RadarChart,
} from "@/components/mdx/lazy";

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
  h2: ({ children, ...props }) => (
    <h2 {...props}>{children}<BookmarkButton id={props.id} /></h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 {...props}>{children}<BookmarkButton id={props.id} /></h3>
  ),
  table: (props) => (
    <div className="not-prose-wrap my-6 overflow-x-auto">
      <table {...props} />
    </div>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
