import type { KnowledgeAsset } from "@/lib/types";

type AssetListProps = {
  assets: KnowledgeAsset[];
  isLoading: boolean;
  error: string;
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));

export function AssetList({ assets, isLoading, error }: AssetListProps) {
  if (isLoading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
        <div className="mt-5 space-y-4">
          {[1, 2, 3].map((item) => (
            <div key={item} className="rounded-lg border border-slate-100 p-4">
              <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-3 w-full animate-pulse rounded bg-slate-100" />
              <div className="mt-2 h-3 w-5/6 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">知识资产库</h2>
          <p className="mt-1 text-sm text-slate-500">
            {assets.length > 0
              ? `${assets.length} 条可检索资产`
              : "当前还没有知识资产"}
          </p>
        </div>
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      ) : null}

      {assets.length === 0 && !error ? (
        <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
          暂无知识资产。添加一条企业文档、产品说明或客户案例后即可开始问答。
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {assets.map((asset) => (
            <article
              key={asset.id}
              className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold leading-6 text-slate-950">
                  {asset.title}
                </h3>
                <span className="shrink-0 text-xs text-slate-400">
                  {formatDate(asset.createdAt)}
                </span>
              </div>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                {asset.content}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {asset.tags.length > 0 ? (
                  asset.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600"
                    >
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No tags</span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
