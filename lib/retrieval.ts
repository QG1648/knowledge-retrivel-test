import type { KnowledgeAsset, RetrievalResult } from "./types";

const normalize = (value: string) => value.trim().toLowerCase();

const tokenize = (query: string) => {
  const normalized = normalize(query);
  if (!normalized) return [];

  // 在中英文/数字边界插入空格，便于分词
  const spaced = normalized
    .replace(/([A-Za-z0-9]+)/g, " $1 ")
    .replace(/([\u4e00-\u9fff])/g, " $1 ")
    .replace(/\s+/g, " ")
    .trim();

  const parts = spaced
    .split(/[\s,，。！？!?;；:：、]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const tokens = new Set<string>();
  tokens.add(normalized);

  for (const part of parts) {
    tokens.add(part);

    // 对中文片段，生成 unigram 与 bigram（2-gram），提高对短问句的匹配能力
    if (/[\u4e00-\u9fff]/.test(part)) {
      const chars = Array.from(part);
      for (let i = 0; i < chars.length; i++) {
        tokens.add(chars[i]);
        if (i < chars.length - 1) {
          tokens.add(chars[i] + chars[i + 1]);
        }
      }
    } else {
      // 对英文或数字串，再按连字符/下划线分割并保留子项
      part.split(/[-_]+/).forEach((sub) => {
        if (sub) tokens.add(sub);
      });
    }
  }

  return Array.from(tokens);
};

type Vocabulary = {
  values: string[];
  index: Map<string, number>;
};

const buildVocabulary = (assets: KnowledgeAsset[], queryTokens: string[]): Vocabulary => {
  const terms = new Set<string>();

  const addTokens = (text: string) => {
    tokenize(text).forEach((token) => terms.add(token));
  };

  assets.forEach((asset) => {
    addTokens(asset.title);
    addTokens(asset.content);
    asset.tags.map(normalize).forEach((tag) => terms.add(tag));
  });

  queryTokens.forEach((token) => terms.add(token));

  const values = Array.from(terms).sort();
  return {
    values,
    index: new Map(values.map((term, idx) => [term, idx]))
  };
};

const buildEmbedding = (tokens: string[], vocabulary: Vocabulary) => {
  const vector = new Array(vocabulary.values.length).fill(0);

  for (const token of tokens) {
    const index = vocabulary.index.get(token);
    if (index !== undefined) {
      vector[index] += 1;
    }
  }

  const sum = vector.reduce((acc, value) => acc + value, 0);
  if (sum === 0) {
    return vector;
  }

  return vector.map((value) => value / sum);
};

const cosineSimilarity = (a: number[], b: number[]) => {
  if (a.length !== b.length || a.length === 0) {
    return 0;
  }

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

const createSnippet = (content: string, terms: string[]) => {
  const normalizedContent = normalize(content);
  const matchedTerm = terms.find((term) => normalizedContent.includes(term));

  if (!matchedTerm) {
    return content.length > 88 ? `${content.slice(0, 88)}...` : content;
  }

  const start = Math.max(normalizedContent.indexOf(matchedTerm) - 24, 0);
  const end = Math.min(start + 96, content.length);
  const prefix = start > 0 ? "..." : "";
  const suffix = end < content.length ? "..." : "";

  return `${prefix}${content.slice(start, end)}${suffix}`;
};

export function retrieveAssets(
  query: string,
  assets: KnowledgeAsset[],
  limit = 3
): RetrievalResult[] {
  const terms = tokenize(query);

  if (terms.length === 0) {
    return [];
  }

  const vocabulary = buildVocabulary(assets, terms);
  const queryEmbedding = buildEmbedding(terms, vocabulary);

  return assets
    .map((asset) => {
      const title = normalize(asset.title);
      const content = normalize(asset.content);
      const tags = asset.tags.map(normalize);
      const matchedTerms = new Set<string>();

      for (const term of terms) {
        let termMatched = false;

        if (title.includes(term)) {
          termMatched = true;
        }

        if (tags.some((tag) => tag.includes(term))) {
          termMatched = true;
        }

        if (content.includes(term)) {
          termMatched = true;
        }

        if (termMatched) {
          matchedTerms.add(term);
        }
      }

      const assetTokens = [
        ...tokenize(asset.title),
        ...tokenize(asset.content),
        ...asset.tags.flatMap((tag) => tokenize(tag))
      ];
      const assetEmbedding = buildEmbedding(assetTokens, vocabulary);
      const vectorScore = cosineSimilarity(queryEmbedding, assetEmbedding);
      const score = Math.round(vectorScore * 100 + matchedTerms.size * 8);

      return {
        assetId: asset.id,
        title: asset.title,
        snippet: createSnippet(asset.content, Array.from(matchedTerms)),
        score,
        vectorScore,
        matchedTerms: Array.from(matchedTerms)
      };
    })
    .filter((result) => result.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, limit);
}
