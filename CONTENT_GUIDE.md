# راهنمای نوشتن محتوا (Content Guide)

Every book lives in `content/books/<slug>/`:

```
content/books/<slug>/
  book.json          ← metadata + chapter list
  overview.mdx       ← book intro page (big picture, mind map, key ideas)
  ch01.mdx … chNN.mdx
```

Run `npm run check` to compile every MDX file and catch syntax errors / unknown components.

## book.json

```json
{
  "slug": "ddia",
  "title": "Designing Data-Intensive Applications",
  "titleFa": "طراحی برنامه‌های داده‌محور",
  "author": "Martin Kleppmann, Chris Riccomini",
  "authorFa": "مارتین کلپمن، کریس ریکومینی",
  "year": 2025,
  "edition": "ویرایش دوم",
  "color": "#0ea5e9",
  "tagline": "یک جمله‌ی فارسی که کتاب را معرفی می‌کند",
  "description": "دو سه جمله‌ی فارسی",
  "level": "پیشرفته",
  "readingTime": "۱۴ فصل · حدود ۳ ساعت مطالعه‌ی این خلاصه",
  "parts": [ { "titleFa": "بخش اول: …", "chapters": [1, 2, 3] } ],
  "chapters": [
    { "n": 1, "file": "ch01", "title": "Trade-Offs in Data Systems Architecture",
      "titleFa": "…", "summary": "یک جمله‌ی فارسی", "minutes": 12 }
  ]
}
```

## Writing rules

- Persian, in your own words. Explain like a senior engineer teaching a smart colleague. **Never copy sentences from the book**; no quotes longer than a few words. Code examples are your own short illustrations.
- English technical terms: first time, give them with `<Term en="Replication">تکثیر</Term>`; afterwards plain Persian (or the English word in backticks if Persians in industry use the English).
- Every chapter file is long-form and rich: 1,500–3,000 Persian words, and **at least 4 visual/interactive components** (diagram, chart, animation, comparison, quiz…). End every chapter with `<Quiz>` (3–5 questions) and `<Flashcards>` (4–8 cards).
- Use `##` and `###` headings (no `#`; the page renders the chapter title).
- Code blocks: fenced with a language (```js, ```sql …). Comments in code may be English.

## MDX gotchas (important — `npm run check` will fail otherwise)

- `{` `}` `<` `>` in normal text break MDX. Write them inside `inline code` or escape as `\{` `\<`. Use "کمتر از" instead of `<` in prose.
- Component props that are arrays/objects use JSX: `items={[ "a", "b" ]}`. Strings inside them use double quotes; escape inner quotes. Do not use backticks inside JSX props except for `Mermaid`'s `chart` (template literal is allowed there).
- No HTML comments `<!-- -->`; use `{/* … */}`.
- Self-close components without children: `<Quiz questions={[...]} />`.
- Leave a blank line before and after every block component.

## Components (all global, no import needed)

### Text blocks
- `<Callout type="note|tip|warning|important" title="…">markdown…</Callout>`
- `<KeyIdea title="…">markdown…</KeyIdea>`: highlighted big idea with an icon.
- `<Analogy title="…">markdown…</Analogy>`: a real-world analogy (e.g. a restaurant kitchen).
- `<Term en="Leader">رهبر</Term>`: inline; shows the English term on hover.
- `<Example title="…">markdown…</Example>`: worked example.

### Structure
- `<Steps items={["قدم اول", "قدم دوم"]} title="…" />`: numbered steps, revealed one by one with animation.
- `<Compare title="…" left={{ title: "…", items: ["…"] }} right={{ title: "…", items: ["…"] }} />`: two-column comparison (pros/cons, A vs B).
- `<Table headers={["…","…"]} rows={[["…","…"],["…","…"]]} />`: comparison table.
- `<Timeline items={[{ label: "۱۹۷۰", title: "…", text: "…" }]} />`: vertical animated timeline.
- `<CardGrid items={[{ icon: "⚡", title: "…", text: "…" }]} />`: grid of concept cards, staggered animation.

### Diagrams
- `<Mermaid chart={`flowchart LR\n A[Client] --> B[Leader]`} caption="…" />`: any Mermaid diagram (flowchart, sequenceDiagram, mindmap, stateDiagram, classDiagram, erDiagram, gantt, quadrantChart, timeline). Node labels may be Persian; wrap them in quotes when they contain spaces or punctuation: `A["کلاینت"]`. Write `chart` as a template literal with real newlines.
- `<Flow nodes={["کاربر", "Load Balancer", "سرور", "دیتابیس"]} title="…" />`: animated horizontal pipeline with a moving packet.
- `<Layers items={[{ title: "…", text: "…" }]} title="…" />`: stacked layers (top = first), e.g. abstraction layers, test pyramid.

### Charts (recharts)
- `<BarChart title="…" data={[{ name: "…", a: 10, b: 20 }]} series={[{ key: "a", label: "…" }, { key: "b", label: "…" }]} unit="ms" horizontal={false} />`
- `<LineChart title="…" data={[{ x: "…", y: 1 }]} xKey="x" series={[{ key: "y", label: "…" }]} unit="" />`
- `<PieChart title="…" data={[{ name: "…", value: 70 }]} />`
- `<RadarChart title="…" data={[{ axis: "…", a: 4, b: 2 }]} series={[{ key: "a", label: "…" }]} />`

Label charts honestly: data that is illustrative (not from a measurement in the book) gets a caption like `caption="اعداد تقریبی و برای تصویرسازی هستند"`. Every chart takes an optional `caption`.

### Interactive demos (custom animations, use where they fit)

Never set purple/violet/indigo colors in any prop: the site owner dislikes purple.

- `<ReplicationDemo />`: leader + followers; user writes, watches log replicate, can kill the leader → failover. (DDIA ch6)
- `<ShardingDemo />`: keys hashed onto shards; add/remove a node and see keys move (hash mod N vs fixed partitions). (DDIA ch7)
- `<LSMTreeDemo />`: writes go to memtable → flush to SSTables → compaction. (DDIA ch4)
- `<PercentilesDemo />`: response-time distribution with p50/p95/p99 markers and a "tail latency amplification" slider. (DDIA ch2)
- `<IsolationDemo />`: two transactions interleaving; toggle isolation level to see lost update / write skew prevented or not. (DDIA ch8)
- `<SeventyPercentDemo />`: the 70% problem: progress bar where AI gets fast to ~70% and the last 30% (edge cases, security, integration) needs human work. (Vibe ch3)
- `<PromptBuilder />`: build a prompt from parts (role, context, task, constraints, examples, output format) and see the quality score change. (Vibe ch2)
- `<TestPyramid />`: interactive testing pyramid (unit/integration/e2e) with counts, speed and cost. (FSE ch5)
- `<CareerLadder />`: levels from junior to principal, click a level to see scope and expectations. (FSE ch14)

- `<BigORace />`: slider for n; animated bars comparing O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ) operation counts. (Grokking ch1)
- `<BinarySearchDemo />`: guess-the-number game: simple search vs binary search on a sorted list, step by step with step counter. (Grokking ch1)
- `<SortingDemo algorithm="selection|quick" />`: animated bar sort, step / play, comparison counter; quick shows the pivot and partitions. (Grokking ch2, ch4)
- `<CallStackDemo fn="factorial|countdown|sum" />`: recursion: stack frames pushed and popped step by step, base case highlighted. (Grokking ch3)
- `<HashTableDemo />`: insert keys, see the hash function pick a slot, collisions chain up, load factor grows and the table resizes. (Grokking ch5)
- `<BSTDemo />`: insert numbers into a binary search tree; compare sorted vs shuffled insertion order and see tree height (why balancing matters). (Grokking ch7, ch8)
- `<GraphSearchDemo algorithm="bfs|dijkstra" />`: preset graph; step through the queue (BFS) or the costs table (Dijkstra) until the shortest path lights up. (Grokking ch6, ch9)
- `<KnapsackDemo />`: dynamic-programming knapsack table filled cell by cell with the formula for the current cell. (Grokking ch11)
- `<KNNDemo />`: click to add a point on a 2D plane, choose k, see the k nearest neighbors and the vote. (Grokking ch12)
- `<SamplingDemo />`: next-token probabilities for a prompt; temperature, top-k and top-p sliders reshape the distribution; sample repeatedly. (AI Engineering ch2)
- `<RAGDemo />`: type a question, see retrieval score a small document set (term overlap vs embedding-like similarity), pick top-k chunks and assemble the final prompt. (AI Engineering ch6)
- `<InferenceLatencyDemo />`: input/output tokens, TTFT and TPOT sliders, batch size; shows total latency, throughput and cost trade-off. (AI Engineering ch9)

### Review
- `<Quiz questions={[{ q: "…", options: ["…","…","…"], answer: 1, explain: "…" }]} />` (answer is the 0-based index)
- `<Flashcards cards={[{ front: "…", back: "…" }]} />`
  Every card also feeds the spaced-repetition page (/review). A card is identified by its book, chapter and `front` text: editing the `back` keeps the reader's progress, editing the `front` starts that card over. Keep fronts short and self-contained (they are shown without the chapter around them).

## overview.mdx

The book's front page (rendered under the book header). Must contain: why read this book, who it is for, a `Mermaid` `mindmap` of the whole book, `<CardGrid>` of 6–9 key ideas, a `<Timeline>` or `<Flow>` of how the parts connect, a chart, a "how to read this" section and a final `<Flashcards>` of the biggest ideas.
