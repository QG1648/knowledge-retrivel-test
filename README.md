# Knowledge Asset QA Workbench

Knowledge Asset QA Workbench 是一个企业级 AI Agent 与数字资产知识库平台 Demo。它不接入真实 LLM 和向量数据库，而是用本地知识资产、关键词检索和 mock Agent 展示完整的问答链路：

```text
User Query -> Retrieve top 3 Knowledge Assets -> Generate Mock Answer -> Return Answer + Sources + Agent Trace
```

这个项目重点体现前端工作台体验、API 设计、检索链路意识、TypeScript 类型边界和可解释 AI 产品思路。

## 技术栈

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Node.js API Route
- 本地内存 Store
- Mock Agent

## 启动方式

```bash
cd knowledge-agent-workbench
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
- Agent 问答：基于检索结果生成 mock answer，不返回脱离来源的固定答案。
- 引用来源：展示每条命中资产的 snippet、score 和 matchedTerms。
- Agent Trace：展示 Query、Retrieved Assets、Scores、Final Answer。
- 状态覆盖：Loading、Empty、Error、Saving、Thinking、无检索结果提示。

## 数据结构设计

知识资产使用轻量结构：

```ts
export type KnowledgeAsset = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
};
```

设计理由：

- `id` 用于前端列表渲染、检索结果引用和后续扩展。
- `title` 是资产的高权重语义入口，适合列表扫描和检索加权。
- `content` 保存可被 Agent 引用的业务正文。
- `tags` 用于业务分类和检索召回增强。
- `createdAt` 支持排序、审计和资产生命周期管理。

检索结果结构：

```ts
export type RetrievalResult = {
  assetId: string;
  title: string;
  snippet: string;
  score: number;
  matchedTerms: string[];
};
```

`score` 和 `matchedTerms` 是为了让 Agent Trace 可解释，`snippet` 是为了让前端和 mock Agent 都能展示“回答基于哪些内容”。

## 检索实现方式

当前版本在 `lib/retrieval.ts` 中实现本地关键词检索：

- 输入 query 后先 normalize。
- 支持空格、标点、英文逗号、中文逗号分词。
- 同时保留原始 query，用于中文无空格场景的 includes 匹配。
- 遍历所有知识资产，对 title、tags、content 分别匹配。
- 标题命中 `+3`，标签命中 `+2`，正文命中 `+1`。
- 过滤 `score = 0` 的结果。
- 按 score 倒序返回 top 3。
- 为每个结果生成 snippet 和 matchedTerms。

这个实现不是语义检索，但足够支撑笔试 Demo 中的 RAG 链路表达：先召回，再基于召回内容回答。

## Agent 回答逻辑

`POST /api/ask` 会调用 `askAgent(query)`：

### 可选：接入大模型

当前实现会先检索本地知识资产并生成 mock 回答；若想接入真实大模型（例如 OpenAI），请在项目根目录设置环境变量：

```bash
export OPENAI_API_KEY=your_api_key_here
# 可选模型名，默认：gpt-4o-mini
export OPENAI_MODEL=gpt-4o-mini
```

当存在 `OPENAI_API_KEY` 时，服务会将检索到的来源拼接成 prompt，调用 OpenAI 的 Chat Completions API 获取回答；若调用失败则回退到本地 mock 答案。

注意：在生产环境请妥善管理密钥并增加调用限流、缓存与审计。


```text
query -> retrieveAssets(query, assets, 3) -> buildAnswer(query, sources)
```

如果没有检索结果，返回：

```text
我没有在当前知识资产中检索到足够相关的信息，因此无法给出可靠回答。你可以补充更多知识资产后再提问。
```

如果有检索结果，回答会引用命中的资产标题、snippet、matchedTerms 和 score，因此不是完全写死的静态文案。

## API 设计

### GET /api/assets

返回全部知识资产：

```ts
{
  assets: KnowledgeAsset[];
}
```

### POST /api/assets

新增知识资产：

```ts
{
  title: string;
  content: string;
  tags: string[];
}
```

返回：

```ts
{
  asset: KnowledgeAsset;
}
```

### POST /api/ask

根据 query 检索并生成 mock answer：

```ts
{
  query: string;
}
```

返回：

```ts
{
  answer: string;
  sources: RetrievalResult[];
  trace: AgentTrace;
}
```

## 为什么当前版本没有接入真实 LLM 和向量数据库

这是一个 4 小时内完成的笔试 Demo，目标是展示产品理解和工程链路，而不是依赖外部服务堆功能。当前版本刻意不接入真实 LLM 和向量数据库，原因是：

- 降低运行门槛，不需要 API Key、数据库服务或网络环境。
- 让面试官可以直接 `npm install && npm run dev` 查看完整流程。
- 突出检索、来源、Trace、错误处理和 UI 状态这些基础能力。
- 避免外部模型不稳定影响 Demo 可复现性。

## 如果要接入真实向量数据库，会怎么改

可以按以下步骤演进：

1. 为 `KnowledgeAsset` 增加 `tenantId`、`sourceType`、`sourceUrl`、`updatedAt`、`metadata` 等字段。
2. 新增 ingestion 流程：文档上传、切分 chunk、清洗、生成 embedding。
3. 将 chunk 写入向量库，比如 Milvus、Qdrant、pgvector 或 Elasticsearch dense vector。
4. 检索时用 embedding 做 topK 召回，再叠加关键词/BM25 做 hybrid search。
5. 引入 rerank 阶段，对召回结果做精排。
6. Agent 生成回答时只把高置信 chunk 作为上下文传给 LLM。
7. 在 Trace 中展示 query rewrite、召回结果、rerank 分数、最终上下文和模型响应。

当前 `retrieveAssets` 可以替换成 `retrieveChunks`，API 和前端的 sources/trace 结构仍然可以保留。

## 如果要支持多租户，会怎么改

多租户不能只在前端做筛选，需要从数据模型、检索、API 和权限边界一起改：

- 数据结构增加 `tenantId`，必要时增加 `workspaceId`、`ownerId`。
- API 从 session/token 中解析租户上下文，禁止客户端直接信任传入的 tenantId。
- Store 或数据库查询必须强制带 tenant scope。
- 向量库 collection 可以按租户隔离，或共享 collection 但 metadata filter 必须强制 tenantId。
- Trace、日志、缓存、任务队列也必须带 tenantId，避免数据串租。
- 后台任务和文档导入流程需要租户级限流、配额和审计。

在真实 ToB 系统中，多租户隔离是底线能力，不应作为后期补丁处理。

## 如果上线到真实 ToB 场景，最担心什么

最担心的是“看起来答得很像真的，但来源不可靠或越权”。具体包括：

- 检索召回了错误或过期资产，Agent 仍然生成自信回答。
- 用户看到不属于自己租户、部门或权限范围的知识。
- 文档来源没有版本管理和可信度标记，导致回答无法审计。
- Trace 不完整，出现事故后无法定位是检索、重排还是生成环节出错。
- 企业知识经常变化，如果没有 ingestion、增量更新和失效机制，答案会快速变旧。

因此真实上线时必须优先做好权限隔离、来源引用、审计日志、置信度提示和人工复核机制。

## 当前未完成事项

- 使用的是内存 Store，服务重启后新增资产会丢失。
- 没有真实文档上传、切分和解析。
- 没有真实 embedding、向量检索和 rerank。
- 没有登录、权限、多租户和审计日志。
- mock Agent 不具备真实自然语言推理能力。
- 没有端到端测试和接口自动化测试。

## 后续迭代方向

- 引入持久化数据库，例如 PostgreSQL。
- 增加文档上传、解析、chunk 管理和索引状态。
- 接入 embedding 模型和 hybrid retrieval。
- 引入 LLM，并把 sources 作为上下文生成回答。
- 增加引用高亮、置信度、反馈和答案纠错。
- 增加租户隔离、角色权限和审计日志。
- 增加 Playwright E2E 测试和 API contract 测试。

## 项目结构

```text
knowledge-agent-workbench/
├─ app/
│  ├─ page.tsx
│  ├─ layout.tsx
│  ├─ globals.css
│  ├─ api/
│  │  ├─ assets/
│  │  │  └─ route.ts
│  │  └─ ask/
│  │     └─ route.ts
├─ components/
│  ├─ AssetList.tsx
│  ├─ AssetForm.tsx
│  ├─ ChatPanel.tsx
│  ├─ SourceList.tsx
│  └─ AgentTrace.tsx
├─ lib/
│  ├─ types.ts
│  ├─ seed.ts
│  ├─ assetStore.ts
│  ├─ retrieval.ts
│  └─ agent.ts
├─ README.md
├─ package.json
└─ tailwind.config.ts
```
