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
import { Steps, Compare, Timeline, CardGrid, Flow, Layers } from "@/components/mdx/structure";

export const metadata = { title: "زمین بازی کامپوننت‌ها" };

/** Dev page: every interactive component on one page. */
export default function Playground() {
  return (
    <div className="prose-fa mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-black">زمین بازی کامپوننت‌ها</h1>
      <ReplicationDemo />
      <ShardingDemo />
      <LSMTreeDemo />
      <PercentilesDemo />
      <IsolationDemo />
      <SeventyPercentDemo />
      <BigORace />
      <BinarySearchDemo />
      <SortingDemo algorithm="selection" />
      <SortingDemo algorithm="quick" />
      <CallStackDemo fn="factorial" />
      <HashTableDemo />
      <BSTDemo />
      <GraphSearchDemo algorithm="bfs" />
      <GraphSearchDemo algorithm="dijkstra" />
      <KnapsackDemo />
      <KNNDemo />
      <SamplingDemo />
      <RAGDemo />
      <InferenceLatencyDemo />
      <PromptBuilder />
      <TestPyramid />
      <CareerLadder />
      <Flow title="Flow" nodes={["کاربر", "Load Balancer", "سرور", "دیتابیس"]} />
      <Layers title="Layers" items={[{ title: "رابط کاربری" }, { title: "منطق" }, { title: "داده", text: "پایین‌ترین لایه" }]} />
      <Steps title="Steps" items={["یک", "دو", "سه"]} />
      <Compare title="Compare" left={{ title: "الف", items: ["۱", "۲"] }} right={{ title: "ب", items: ["۳"] }} />
      <Timeline items={[{ label: "۱۹۷۰", title: "رابطه‌ای", text: "کاد" }, { label: "۲۰۱۰", title: "NoSQL" }]} />
      <CardGrid items={[{ icon: "⚡", title: "سریع", text: "متن" }, { icon: "🛡️", title: "امن" }]} />
    </div>
  );
}
