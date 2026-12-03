import { useEffect, useState } from "react";
import {
  ArrowUp,
  FileText,
  Mail,
  MessageSquare,
  Table2,
  Database,
  AlertTriangle,
} from "lucide-react";

type Source = { icon: typeof FileText; label: string };
type Item = {
  q: string;
  a: string;
  sources: Source[];
  note?: string;
};

const items: Item[] = [
  {
    q: "Why did we change our pricing last spring?",
    a: "Churn among small teams rose two quarters in a row. Leadership chose usage-based tiers after a pilot with 40 accounts.",
    sources: [
      { icon: FileText, label: "Board memo · Apr" },
      { icon: Table2, label: "Churn model.xlsx" },
      { icon: MessageSquare, label: "#pricing thread" },
    ],
  },
  {
    q: "What have we promised Northwind?",
    a: "Dedicated support through Q4, SSO by June, and a quarterly roadmap review with their CTO.",
    sources: [
      { icon: Mail, label: "Contract email" },
      { icon: Database, label: "CRM · Northwind" },
    ],
    note: "Two documents disagree on the SSO date.",
  },
  {
    q: "Which projects are slipping right now?",
    a: "Atlas and Mercury are behind by two sprints. Both depend on the same data migration.",
    sources: [
      { icon: Table2, label: "Project tracker" },
      { icon: MessageSquare, label: "Stand-up notes" },
    ],
  },
];

export function AskDemo() {
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<"typing" | "thinking" | "answer">("typing");
  const item = items[idx]!;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTyped(item.q);
      setPhase("answer");
      const t = setTimeout(() => setIdx((i) => (i + 1) % items.length), 7000);
      return () => clearTimeout(t);
    }
    setTyped("");
    setPhase("typing");
    let i = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const type = setInterval(() => {
      i++;
      setTyped(item.q.slice(0, i));
      if (i >= item.q.length) {
        clearInterval(type);
        timers.push(setTimeout(() => setPhase("thinking"), 350));
        timers.push(setTimeout(() => setPhase("answer"), 1400));
        timers.push(setTimeout(() => setIdx((n) => (n + 1) % items.length), 7600));
      }
    }, 38);
    return () => {
      clearInterval(type);
      timers.forEach(clearTimeout);
    };
  }, [idx, item.q]);

  return (
    <div className="glass-strong relative mx-auto w-full max-w-2xl overflow-hidden rounded-[28px] p-2">
      <div className="flex items-center gap-1.5 px-4 pb-2 pt-2">
        <span className="size-2.5 rounded-full bg-glass-border" />
        <span className="size-2.5 rounded-full bg-glass-border" />
        <span className="size-2.5 rounded-full bg-glass-border" />
        <span className="ml-auto text-[11px] text-muted-foreground">Ask Mapple</span>
      </div>

      <div className="min-h-[280px] rounded-[22px] bg-glass p-5 sm:p-7">
        {/* Question */}
        <div className="flex justify-end">
          <div className="max-w-[85%] rounded-2xl rounded-br-md bg-glass-strong px-4 py-2.5 text-[15px] text-foreground">
            {typed}
            {phase === "typing" && (
              <span className="animate-caret ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-solar" />
            )}
          </div>
        </div>

        {/* Thinking */}
        {phase === "thinking" && (
          <div className="mt-6 flex items-center gap-2 text-[13px] text-muted-foreground animate-in fade-in">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-solar opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-solar" />
            </span>
            Connecting {item.sources.length} sources…
          </div>
        )}

        {/* Answer */}
        {phase === "answer" && (
          <div key={idx} className="mt-6 animate-in fade-in slide-in-from-bottom-2 duration-700">
            <p className="text-[17px] leading-relaxed text-foreground">{item.a}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {item.sources.map((s) => (
                <span
                  key={s.label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-glass-border bg-glass px-3 py-1 text-[12px] text-muted-foreground"
                >
                  <s.icon className="size-3.5 text-solar" />
                  {s.label}
                </span>
              ))}
            </div>
            {item.note && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-caution/30 bg-caution/10 px-3 py-2 text-[12px] text-caution">
                <AlertTriangle className="size-3.5" />
                {item.note}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center gap-3 rounded-[22px] bg-glass px-4 py-3">
        <span className="flex-1 truncate text-[14px] text-muted-foreground">
          Ask anything your company knows…
        </span>
        <span className="flex size-8 items-center justify-center rounded-full bg-foreground text-background">
          <ArrowUp className="size-4" />
        </span>
      </div>
    </div>
  );
}
