
## 技术栈

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Node.js API Route
- 本地内存 Store

## 启动方式

```bash
cd knowledge-retrivel-test
npm install
npm run dev
```

启动后访问：

```text
http://localhost:3000
```

## 功能说明

- 知识资产列表：展示标题、内容摘要、标签和创建时间。
- 新增知识资产：支持 Title、Content、Tags，Title 和 Content 必填。
- Tags 解析：支持英文逗号和中文逗号分隔。
- 本地检索：对 title、content、tags 做关键词匹配并返回 top 3。
- 引用来源：展示每条命中资产的 snippet、score 和 matchedTerms。
- Agent Trace：展示 Query、Retrieved Assets、Scores、Final Answer。
- 状态覆盖：Loading、Empty、Error、Saving、Thinking、无检索结果提示。
 


## 快速开始（在本机运行）

1. 安装依赖

```bash
cd knowledge-retrivel-test
npm install
```

2. 本地运行（开发模式）

```bash
npm run dev
```

3. 打开浏览器访问

```text
http://localhost:3000
```

## 运行目录与入口
- 前端：`app/page.tsx`（Next.js App Router 页面）
- API：`app/api/ask/route.ts` 和 `app/api/assets/route.ts`
- 检索与 Agent 逻辑：`lib/retrieval.ts`、`lib/agent.ts`
- 数据模型与本地存储：`lib/assetStore.ts`、`lib/types.ts`

## 我如何设计知识资产的数据结构？

设计目标：简单、可扩展、支持后续向量化与多租户。

核心结构（TypeScript）示例：

```ts
export type KnowledgeAsset = {
  id: string;               // 全局唯一 ID
  title: string;            // 资产标题
  content: string;          // 原文内容
  tags: string[];           // 业务分类标签
  createdAt: string;        // 创建时间 ISO
};
```

设计理由：保留 `metadata` 和 `tenantId` 以便在接入向量库或支持多租户时无痛扩展。系统可以把大文档切分为 chunk 并把 chunk 作为检索单元，但仍把 chunk 映射回原始 `KnowledgeAsset` 以便引用来源。

检索返回类型示例：

```ts
export type RetrievalResult = {
  assetId: string;
  title: string;
  snippet: string;
  score: number; // 0..1 或自定义分数体系
  vectorScore: number;
  matchedTerms: string[];
}
```

这能兼容本地关键词检索与未来的向量检索（embedding + vector store）。

## 如何实现检索？

当前实现位于 `lib/retrieval.ts`，以“轻量关键词匹配 + 简单打分”作为检索逻辑：

- 预处理：对 `query` 做 normalize（小写、去标点、逗号分词）。
- 分词/短语匹配：处理英文空格与中文无空格的场景，保留原始 query 用于包含匹配。
- 遍历所有 asset：分别对 `title`、`tags`、`content` 做包含或词匹配。
- 打分规则（示例）：title 命中 +3，tag 命中 +2，content 命中 +1；可以累加并归一化。
- 生成 `snippet`：选取命中位置的若干字符作为上下文片段。
- 返回按 score 排序的 top N（默认 3），同时返回 matchedTerms 以便 UI 可解释。

优点：实现简单、无外部依赖、易于理解；适合 demo 与小规模数据集。缺点：非语义检索，对同义词/上下文理解弱，规模扩大后性能和精确度会受限。

## 如果要接入真实向量数据库，我会怎么改？

总体思路：把检索分为两阶段——向量召回（semantic）+ 精排（rerank / hybrid / BM25）。具体改动：

1. 文档处理与 chunk：实现 ingestion 流程，上传文档后切分为合理长度的 chunk（带上下文），每个 chunk 存储原始 assetId。
2. 生成 embedding：使用本地或云端 embedding 服务生成向量（例如 OpenAI embedding、local models）。
3. 向量存储：选择向量数据库（Qdrant、Milvus、Weaviate、pgvector、Elasticsearch dense vector 等），将 vector + metadata 写入。
4. 检索流程：query -> embed(query) -> vectorDB.search(topK) -> 得到 chunk 列表 -> 可选用 BM25 混合检索（hybrid）-> Rerank（cross-encoder 或基于语义相似度的二次打分）。
5. 安全与多租户：在向量查询时加 metadata filter（tenantId、visibility 等）。
6. Agent 调用：只把高置信 chunk 拼接到 prompt 里，限制上下文 token 数量并在 Trace 中显示来源与置信度。

数据迁移注意点：保持 chunk -> asset 的映射关系，保留原始文本片段用于展示与审计。

## 如果要支持多租户，我会怎么改？

多租户改造涉及数据模型、API、安全、配额与运维：

- 数据模型：在 `KnowledgeAsset` 和 chunk metadata 中强制包含 `tenantId`（且不可被客户端任意设置）。
- API 层：所有请求必须经过认证，服务端从 token/session 中解析 `tenantId` 并作为查询/写入的强制过滤条件。
- 向量库：为每个租户创建独立 collection，或在共享 collection 上强制 metadata filter（推荐按安全与成本做权衡）。
- 配额与隔离：限制单租户的索引大小、请求速率、并发 LLM 调用配额、存储配额。
- 审计与日志：所有检索、导入、更新操作都要记录租户上下文、操作者、时间戳和请求参数。
- 权限控制：支持组织/团队/角色权限（谁可以上传、谁可以查看、谁可以导出）。

实现原则：不要把租户隔离留到后面补，早期设计 metadata 和查询断言能节省大量后期成本。

## 如果这个系统上线到真实 ToB 场景，我最担心的问题是什么？

1. 数据越权与隐私：检索结果把非授权内容暴露给不该看到的用户。必须确保每个检索请求带有租户/权限上下文并在服务端强制校验。
2. 可解释性与审计：LLM 可能会“自信地编造”答案（hallucination），需要展示来源片段、置信度与审计链路以便复核。
3. 数据新鲜度与失效：企业知识频繁变更，缺乏增量更新和过期策略会导致答案错误。
4. 性能与成本：向量库、embedding 和 LLM 调用成本高，必须考虑缓存、限流、批量请求和成本监控。
5. 安全与合规：企业场景对数据保存、备份、敏感数据处理有严格要求（合规、加密、访问控制等）。

优先级建议：先保证「访问控制 + 来源可追溯 + 误差可复核」，再考虑精度与性能优化。

## 未完成事项（当前仓库状态）

- 使用内存 Store（lib/assetStore.ts），服务重启会丢失数据。
- 未实现文档上传、分片（chunk）与批量 ingestion。
- 未接入 embedding 与向量数据库（仅关键词检索）。
- 未实现登录、权限、多租户隔离与审计日志。
- 未加入端到端测试与 CI。

## 继续迭代我会怎么做

短期：
- 引入简单持久化（SQLite/Postgres）存储 assets 与 chunk 映射。
- 增加文档上传 + 切分 pipeline（文本、PDF、Markdown）。
- 接入开源 embedding（或使用 OpenAI embedding）并把向量写入 pgvector 或 Qdrant（PoC）。
- 增加单元测试与 API contract 测试。

中期：
- 完善多租户设计与权限校验。
- 引入缓存层与调用限流，优化成本。
- 增加 rerank 模块与模型响应质量监控。
- 加入审计日志、指标与告警体系。

长期：
- 支持数据治理（版本、回滚、删除/合规删档）。
- UI/UX 改进：来源高亮、反馈回路、人工标注与训练数据收集。
- 可配置的检索策略与插件化向量后端适配层。