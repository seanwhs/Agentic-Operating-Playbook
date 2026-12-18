import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Layers,
  RefreshCw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from "lucide-react";

type DelegationLevel = {
  level: number;
  name: string;
  summary: string;
  oversight: string;
};

type PromptPart = {
  key: "Role" | "Objective" | "Scope" | "Constraints" | "Method" | "Output";
  pair: string;
  description: string;
  placeholder: string;
};

type FormulaItem = {
  component: string;
  role: string;
  detail: string;
};

type ApprovalTier = {
  tier: string;
  mode: string;
  reversibility: string;
  examples: string;
  badgeClass: string;
};

const DELEGATION_LEVELS: DelegationLevel[] = [
  {
    level: 1,
    name: "Manual",
    summary: "Work done entirely by hand with no autonomous execution.",
    oversight: "100% human-authored and verified.",
  },
  {
    level: 2,
    name: "Copilot",
    summary: "Interactive collaboration inside the active workspace.",
    oversight: "Real-time co-editing line by line.",
  },
  {
    level: 3,
    name: "Draft-and-approve",
    summary: "System prepares complete artifacts for human sign-off.",
    oversight: "Gate review before any commit or send.",
  },
  {
    level: 4,
    name: "Delegated pipelines",
    summary: "Multi-step workflows run end-to-end inside defined rails.",
    oversight: "Exception alerts and run telemetry.",
  },
  {
    level: 5,
    name: "Supervised autonomy",
    summary: "Continuous operation under periodic check-ins.",
    oversight: "Scheduled audits and drift reviews.",
  },
];

const PROMPT_PARTS: PromptPart[] = [
  {
    key: "Role",
    pair: "Identity & Intent",
    description: "Defines the persona, domain lens, and operating posture.",
    placeholder: "Principal systems architect reviewing a release plan",
  },
  {
    key: "Objective",
    pair: "Identity & Intent",
    description: "States the concrete outcome required for this run.",
    placeholder: "Identify regressions, blast radius, and rollback steps",
  },
  {
    key: "Scope",
    pair: "Blast Radius",
    description: "Lists in-bounds files, repos, accounts, or datasets.",
    placeholder: "Only src/auth and docs/migrations; ignore billing",
  },
  {
    key: "Constraints",
    pair: "Blast Radius",
    description: "Sets hard guardrails, budgets, and forbidden actions.",
    placeholder: "No schema edits, no external API calls, read-only diff",
  },
  {
    key: "Method",
    pair: "Deliverable Spec",
    description: "Specifies the reasoning sequence or verification checks.",
    placeholder: "Trace token expiry paths first, then rank by severity",
  },
  {
    key: "Output",
    pair: "Deliverable Spec",
    description: "Locks in structure, tone, and artifact format.",
    placeholder: "Markdown table + 3-bullet executive summary",
  },
];

const FORMULAS: FormulaItem[] = [
  {
    component: "NotebookLM",
    role: "Knowledge",
    detail: "Grounds synthesis in curated sources and citations.",
  },
  {
    component: "Gemini Agent",
    role: "Execution",
    detail: "Plans, invokes tools, and drafts multi-step work.",
  },
  {
    component: "Automation",
    role: "Continuity",
    detail: "Triggers schedules, handoffs, and repeatable runs.",
  },
  {
    component: "Human judgment",
    role: "Direction & accountability",
    detail: "Defines priorities, approves risk, and owns outcomes.",
  },
];

const OPERATING_CYCLE = [
  "Capture",
  "Organize",
  "Understand",
  "Connect",
  "Plan",
  "Execute",
  "Verify",
  "Learn",
] as const;

const APPROVAL_LEVELS: ApprovalTier[] = [
  {
    tier: "Information",
    mode: "Autonomous",
    reversibility: "Read-only / zero side effects",
    examples: "Search, summarize, inspect logs, query docs",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  {
    tier: "Operations",
    mode: "Review",
    reversibility: "Reversible / internal state",
    examples: "Draft PRs, branch builds, staging configs, notes",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  {
    tier: "External actions",
    mode: "Explicit approval",
    reversibility: "Irreversible / public or financial impact",
    examples: "Sending emails, merging to main, billing, deploys",
    badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
];

export function App() {
  const [query, setQuery] = useState("");
  const [delegationIdx, setDelegationIdx] = useState(2);
  const [activePromptKey, setActivePromptKey] =
    useState<PromptPart["key"]>("Role");
  const [promptValues, setPromptValues] = useState<Record<PromptPart["key"], string>>({
    Role: PROMPT_PARTS[0].placeholder,
    Objective: PROMPT_PARTS[1].placeholder,
    Scope: PROMPT_PARTS[2].placeholder,
    Constraints: PROMPT_PARTS[3].placeholder,
    Method: PROMPT_PARTS[4].placeholder,
    Output: PROMPT_PARTS[5].placeholder,
  });
  const [activeCycleIdx, setActiveCycleIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();

  const matchesFilter = (text: string) =>
    !normalizedQuery || text.toLowerCase().includes(normalizedQuery);

  const filteredDelegation = useMemo(
    () =>
      DELEGATION_LEVELS.filter((item) =>
        matchesFilter(`${item.name} ${item.summary} ${item.oversight}`),
      ),
    [normalizedQuery],
  );

  const filteredPromptParts = useMemo(
    () =>
      PROMPT_PARTS.filter((part) =>
        matchesFilter(`${part.key} ${part.pair} ${part.description}`),
      ),
    [normalizedQuery],
  );

  const filteredFormulas = useMemo(
    () =>
      FORMULAS.filter((item) =>
        matchesFilter(`${item.component} ${item.role} ${item.detail}`),
      ),
    [normalizedQuery],
  );

  const filteredCycle = useMemo(
    () => OPERATING_CYCLE.filter((step) => matchesFilter(step)),
    [normalizedQuery],
  );

  const filteredApprovals = useMemo(
    () =>
      APPROVAL_LEVELS.filter((tier) =>
        matchesFilter(
          `${tier.tier} ${tier.mode} ${tier.reversibility} ${tier.examples}`,
        ),
      ),
    [normalizedQuery],
  );

  const currentDelegation = DELEGATION_LEVELS[delegationIdx];
  const activePromptPart =
    PROMPT_PARTS.find((p) => p.key === activePromptKey) ?? PROMPT_PARTS[0];

  const compiledPrompt = PROMPT_PARTS.map(
    (p) => `${p.key.toUpperCase()}: ${promptValues[p.key]}`,
  ).join("\n");

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(compiledPrompt);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen bg-[#0b0f17] text-gray-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0b0f17]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-widest text-indigo-400 uppercase">
              Operating Canvas · React 19
            </p>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              Agentic Operating Playbook
            </h1>
          </div>

          <label className="relative block w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter frameworks..."
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2 pr-3 pl-9 text-sm text-white placeholder-gray-400 outline-none transition focus:border-indigo-400"
            />
          </label>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8">
        {matchesFilter(
          "golden rule automate process never accountability consequences",
        ) && (
          <section className="rounded-2xl border border-indigo-400/30 bg-gradient-to-r from-indigo-500/15 via-slate-900 to-sky-500/10 p-6">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-indigo-300" />
              <div>
                <h2 className="text-xs font-semibold tracking-widest text-indigo-300 uppercase">
                  The Golden Rule
                </h2>
                <p className="mt-1 text-lg font-medium text-white">
                  Automate the process, never the accountability.
                </p>
                <p className="mt-1 text-sm text-gray-300">
                  Systems can multiply speed and consistency, but humans still own
                  the consequences.
                </p>
              </div>
            </div>
          </section>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {filteredDelegation.length > 0 && (
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
                  <h2 className="text-base font-semibold text-white">
                    The Five Delegation Levels
                  </h2>
                </div>
                <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
                  Level {currentDelegation.level} / 5
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={DELEGATION_LEVELS.length - 1}
                value={delegationIdx}
                onChange={(e) => setDelegationIdx(Number(e.target.value))}
                aria-label="Delegation level"
                className="mt-4 w-full accent-indigo-400"
              />

              <div className="mt-3 flex flex-wrap gap-1.5">
                {filteredDelegation.map((item) => {
                  const idx = DELEGATION_LEVELS.findIndex(
                    (d) => d.level === item.level,
                  );
                  const active = idx === delegationIdx;
                  return (
                    <button
                      key={item.level}
                      type="button"
                      onClick={() => setDelegationIdx(idx)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? "border-indigo-400 bg-indigo-500/20 text-white"
                          : "border-white/10 bg-white/[0.02] text-gray-400 hover:text-white"
                      }`}
                    >
                      {item.level}. {item.name}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4">
                <p className="text-sm font-semibold text-white">
                  {currentDelegation.name}
                </p>
                <p className="mt-1 text-sm text-gray-300">
                  {currentDelegation.summary}
                </p>
                <p className="mt-2 text-xs text-indigo-300">
                  Oversight: {currentDelegation.oversight}
                </p>
              </div>
            </section>
          )}

          {filteredFormulas.length > 0 && (
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-sky-400" />
                <h2 className="text-base font-semibold text-white">
                  The Four Formulas
                </h2>
              </div>
              <p className="mt-1 text-sm text-gray-400">
                Responsibilities separated cleanly across the stack.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {filteredFormulas.map((item) => (
                  <div
                    key={item.component}
                    className="rounded-xl border border-white/10 bg-black/30 p-4"
                  >
                    <p className="text-xs font-medium tracking-wider text-sky-300 uppercase">
                      {item.role}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                      {item.component}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-gray-300">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {filteredPromptParts.length > 0 && (
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-emerald-400" />
                <h2 className="text-base font-semibold text-white">
                  The Six-Part Prompt
                </h2>
              </div>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/10"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy template
                  </>
                )}
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {filteredPromptParts.map((part) => (
                <button
                  key={part.key}
                  type="button"
                  onClick={() => setActivePromptKey(part.key)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    activePromptKey === part.key
                      ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                      : "border-white/10 bg-black/25 text-gray-300 hover:text-white"
                  }`}
                >
                  {part.key}{" "}
                  <span className="text-gray-400">· {part.pair}</span>
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                <p className="text-xs font-semibold tracking-wider text-emerald-300 uppercase">
                  {activePromptPart.key} ({activePromptPart.pair})
                </p>
                <p className="mt-1 text-sm text-gray-300">
                  {activePromptPart.description}
                </p>
                <textarea
                  rows={3}
                  value={promptValues[activePromptPart.key]}
                  onChange={(e) =>
                    setPromptValues((prev) => ({
                      ...prev,
                      [activePromptPart.key]: e.target.value,
                    }))
                  }
                  className="mt-3 w-full rounded-lg border border-white/10 bg-[#0b0f17] p-2.5 text-sm text-white outline-none focus:border-emerald-400"
                />
              </div>

              <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/50 p-4 font-mono text-xs leading-relaxed text-gray-200">
                {compiledPrompt}
              </pre>
            </div>
          </section>
        )}

        {filteredCycle.length > 0 && (
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4 text-amber-400" />
              <h2 className="text-base font-semibold text-white">
                The Operating Cycle
              </h2>
            </div>
            <p className="mt-1 text-sm text-gray-400">
              Closed feedback loop so insights precede action and every run
              improves the next.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
              {filteredCycle.map((step) => {
                const idx = OPERATING_CYCLE.indexOf(step);
                const active = idx === activeCycleIdx;
                return (
                  <button
                    key={step}
                    type="button"
                    onClick={() => setActiveCycleIdx(idx)}
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-amber-400/60 bg-amber-500/15 text-white"
                        : "border-white/10 bg-black/30 text-gray-300 hover:text-white"
                    }`}
                  >
                    <span className="block font-mono text-[11px] text-gray-400">
                      0{idx + 1}
                    </span>
                    <span className="mt-1 block text-sm font-medium">
                      {step}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {filteredApprovals.length > 0 && (
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              <h2 className="text-base font-semibold text-white">
                The Three Approval Levels
              </h2>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-gray-400 uppercase">
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4">Oversight</th>
                    <th className="py-2.5 pr-4">Reversibility</th>
                    <th className="py-2.5">Examples</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredApprovals.map((row) => (
                    <tr key={row.tier}>
                      <td className="py-3 pr-4 font-medium text-white">
                        {row.tier}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${row.badgeClass}`}
                        >
                          {row.mode}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-gray-300">
                        {row.reversibility}
                      </td>
                      <td className="py-3 text-gray-400">{row.examples}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
