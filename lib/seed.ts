import type { KnowledgeAsset } from "./types";

export const seedAssets: KnowledgeAsset[] = [
  {
    id: "asset-aios",
    title: "AIOS 平台介绍",
    content:
      "AIOS 是一个面向企业的智能体操作平台，支持知识库、工具调用、工作流编排和多智能体协作。",
    tags: ["AIOS", "智能体", "企业平台"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-digital-kb",
    title: "数字资产知识库",
    content:
      "数字资产知识库用于沉淀企业文档、业务流程、销售资料、客户案例和产品说明，并支持智能检索和问答。",
    tags: ["知识库", "数字资产", "企业文档"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-agent-workflow",
    title: "Agent 工作流",
    content:
      "Agent 可以通过任务拆解、工具调用、上下文记忆和结果校验完成复杂任务，但需要可观测性和权限控制来保证可靠性。",
    tags: ["Agent", "工作流", "可观测性"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-rag-system",
    title: "RAG 检索增强生成",
    content:
      "RAG 通过知识检索和大模型生成结合的方式，让 Agent 在回答问题时参考企业内部资料，从而提升答案的准确性和可追溯性。",
    tags: ["RAG", "知识检索", "大模型"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-vector-database",
    title: "向量数据库",
    content:
      "向量数据库用于存储文档、图片、日志等内容的向量表示，并通过相似度计算实现语义检索，是知识库问答系统的重要基础组件。",
    tags: ["向量数据库", "语义检索", "Embedding"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-agent-trace",
    title: "Agent Trace 过程追踪",
    content:
      "Agent Trace 用于记录智能体的思考步骤、检索结果、工具调用和最终输出，帮助开发者分析问题、定位错误并优化执行链路。",
    tags: ["Agent Trace", "过程追踪", "调试"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-tool-calling",
    title: "工具调用能力",
    content:
      "工具调用能力允许 Agent 根据用户意图选择合适的外部工具，例如查询数据库、调用接口、读取文件或执行工作流，从而完成更复杂的业务任务。",
    tags: ["工具调用", "Function Calling", "业务接口"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-permission-control",
    title: "权限控制机制",
    content:
      "企业级 Agent 平台需要对知识库访问、工具调用、数据操作和用户角色进行权限控制，防止越权访问和敏感数据泄露。",
    tags: ["权限控制", "企业安全", "数据保护"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-multi-agent",
    title: "多智能体协作",
    content:
      "多智能体协作通过将任务分配给不同角色的 Agent，例如规划 Agent、执行 Agent 和审核 Agent，提升复杂任务处理的效率和可靠性。",
    tags: ["多智能体", "任务拆解", "协作"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-workflow-orchestration",
    title: "工作流编排",
    content:
      "工作流编排用于把检索、判断、工具调用、人工确认和结果输出等步骤串联起来，使企业 AI 应用能够按照稳定流程执行任务。",
    tags: ["工作流编排", "流程自动化", "AI 应用"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-knowledge-indexing",
    title: "知识索引构建",
    content:
      "知识索引构建通常包括文档解析、文本切块、向量化、元数据标注和索引入库等步骤，是提升知识库检索质量的关键环节。",
    tags: ["知识索引", "文本切块", "元数据"],
    createdAt: new Date().toISOString()
  },
  {
    id: "asset-answer-citation",
    title: "答案引用来源",
    content:
      "答案引用来源用于展示 Agent 回答所依据的知识资产、文档片段或检索结果，帮助用户判断答案是否可信，并支持进一步查看原始资料。",
    tags: ["引用来源", "可信问答", "知识溯源"],
    createdAt: new Date().toISOString()
  }
];
