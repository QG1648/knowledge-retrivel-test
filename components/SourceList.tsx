import type { RetrievalResult } from "@/lib/types";

type SourceListProps = {
  sources: RetrievalResult[];
  hasAsked: boolean;
};

export function SourceList({ sources, hasAsked }: SourceListProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <h2 className="text-base font-semibold text-slate-950">引用来源</h2>
      {!hasAsked ? (
        <p className="mt-3 text-sm leading-6 text-slate-500">
          提问后，这里会展示 Agent 实际引用的知识资产。
        </p>
      ) : sources.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-500">
          没有检索到可引用来源。可以新增更相关的知识资产后再次提问。
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {sources.map((source) => (
            <article
              key={source.assetId}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900">
                  {source.title}
                </h3>
                <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                  score {source.score}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {source.snippet}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {source.matchedTerms.map((term) => (
                  <span
                    key={term}
                    className="rounded-md border border-sky-100 bg-sky-50 px-2 py-1 text-xs font-medium text-sky-700"
                  >
                    {term}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
