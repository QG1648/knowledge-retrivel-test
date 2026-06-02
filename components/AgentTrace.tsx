import type { AgentTrace as AgentTraceType } from "@/lib/types";

type AgentTraceProps = {
  trace: AgentTraceType | null;
};

export function AgentTrace({ trace }: AgentTraceProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <h2 className="text-base font-semibold text-slate-950">Agent Trace</h2>
      {!trace ? (
        <p className="mt-3 text-sm leading-6 text-slate-500">
          Trace 会记录 Query、Retrieved Assets、Scores 和 Final Answer。
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Query
            </p>
            <p className="mt-1 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
              {trace.query}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Retrieved Assets
            </p>
            {trace.retrievedAssets.length === 0 ? (
              <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-500">
                No matched assets.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {trace.retrievedAssets.map((asset) => (
                  <div
                    key={asset.assetId}
                    className="rounded-lg border border-slate-200 px-3 py-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-slate-800">
                        {asset.title}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        score {asset.score}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      matched:{" "}
                      {asset.matchedTerms.length > 0
                        ? asset.matchedTerms.join(", ")
                        : "none"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Final Answer
            </p>
            <p className="mt-1 whitespace-pre-wrap rounded-lg bg-slate-950 px-3 py-3 text-sm leading-6 text-slate-50">
              {trace.finalAnswer}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
