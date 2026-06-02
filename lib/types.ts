export type KnowledgeAsset = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
};

export type RetrievalResult = {
  assetId: string;
  title: string;
  snippet: string;
  score: number;
  vectorScore: number;
  matchedTerms: string[];
};

export type AgentTrace = {
  query: string;
  retrievedAssets: RetrievalResult[];
  finalAnswer: string;
};

export type AskResponse = {
  answer: string;
  sources: RetrievalResult[];
  trace: AgentTrace;
};

export type CreateAssetInput = {
  title: string;
  content: string;
  tags: string[];
};
