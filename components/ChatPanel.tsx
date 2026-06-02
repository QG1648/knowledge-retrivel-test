"use client";

import { FormEvent, useState } from "react";
import type { AgentTrace, AskResponse, RetrievalResult } from "@/lib/types";
import { AgentTrace as AgentTraceView } from "./AgentTrace";
import { SourceList } from "./SourceList";

type ChatPanelProps = {
  onTraceChange?: (trace: AgentTrace | null) => void;
};

export function ChatPanel({ onTraceChange }: ChatPanelProps) {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<RetrievalResult[]>([]);
  const [trace, setTrace] = useState<AgentTrace | null>(null);
  const [error, setError] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [hasAsked, setHasAsked] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const cleanQuery = query.trim();
    if (!cleanQuery) {
      setError("请输入问题后再提交。");
      return;
    }

    setIsThinking(true);
    setHasAsked(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ query: cleanQuery })
      });
      const data = (await response.json()) as AskResponse & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Agent 请求失败。");
      }

      setAnswer(data.answer);
      setSources(data.sources);
      setTrace(data.trace);
      onTraceChange?.(data.trace);
    } catch (error) {
      setAnswer("");
      setSources([]);
      setTrace(null);
      onTraceChange?.(null);
      setError(error instanceof Error ? error.message : "提问失败，请重试。");
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Agent 问答
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              回答会严格基于本地知识资产检索结果生成。
            </p>
          </div>
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-500">
            Mock Agent
          </span>
        </div>

        <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
          <textarea
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-h-28 w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm leading-6 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100"
            placeholder="例如：AIOS 如何支持企业 Agent 工作流？"
          />

          {error ? (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isThinking || !query.trim()}
            className="rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isThinking ? "Thinking..." : "Ask Agent"}
          </button>
        </form>

        <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Answer
          </p>
          {isThinking ? (
            <div className="mt-3 space-y-2">
              <div className="h-4 w-11/12 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-9/12 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-7/12 animate-pulse rounded bg-slate-200" />
            </div>
          ) : answer ? (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">
              {answer}
            </p>
          ) : (
            <p className="mt-2 text-sm leading-6 text-slate-500">
              还没有回答。请输入问题并提交。
            </p>
          )}
        </div>
      </section>

      <SourceList sources={sources} hasAsked={hasAsked} />
      <AgentTraceView trace={trace} />
    </div>
  );
}
