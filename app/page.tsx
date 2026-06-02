"use client";

import { useEffect, useState } from "react";
import { AssetForm } from "@/components/AssetForm";
import { AssetList } from "@/components/AssetList";
import { ChatPanel } from "@/components/ChatPanel";
import type { CreateAssetInput, KnowledgeAsset } from "@/lib/types";

type AssetsResponse = {
  assets?: KnowledgeAsset[];
  asset?: KnowledgeAsset;
  error?: string;
};

export default function Home() {
  const [assets, setAssets] = useState<KnowledgeAsset[]>([]);
  const [isLoadingAssets, setIsLoadingAssets] = useState(true);
  const [assetError, setAssetError] = useState("");

  const loadAssets = async () => {
    setAssetError("");
    setIsLoadingAssets(true);

    try {
      const response = await fetch("/api/assets");
      const data = (await response.json()) as AssetsResponse;

      if (!response.ok) {
        throw new Error(data.error || "加载知识资产失败。");
      }

      setAssets(data.assets || []);
    } catch (error) {
      setAssetError(
        error instanceof Error ? error.message : "加载知识资产失败。"
      );
    } finally {
      setIsLoadingAssets(false);
    }
  };

  useEffect(() => {
    void loadAssets();
  }, []);

  const handleCreateAsset = async (input: CreateAssetInput) => {
    const response = await fetch("/api/assets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(input)
    });
    const data = (await response.json()) as AssetsResponse;

    if (!response.ok) {
      throw new Error(data.error || "保存知识资产失败。");
    }

    if (data.asset) {
      setAssets((current) => [data.asset as KnowledgeAsset, ...current]);
    }
  };

  return (
    <main className="min-h-screen bg-[#f6f7f9] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Enterprise AI Agent Demo
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-950">
              Knowledge Asset QA Workbench
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              一个面向数字资产知识库的可解释 Agent 工作台，展示资产管理、本地检索、基于来源回答和 Trace 可观测链路。
            </p>
          </div>
          <div className="flex gap-2 text-xs font-medium text-slate-500">
            <span className="rounded-md border border-slate-200 bg-white px-3 py-2">
              Next.js
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-3 py-2">
              TypeScript
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-3 py-2">
              Mock RAG
            </span>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <aside className="space-y-5">
            <AssetList
              assets={assets}
              isLoading={isLoadingAssets}
              error={assetError}
            />
            <AssetForm onCreate={handleCreateAsset} />
          </aside>

          <section>
            <ChatPanel />
          </section>
        </div>
      </div>
    </main>
  );
}
