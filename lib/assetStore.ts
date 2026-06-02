import { seedAssets } from "./seed";
import type { CreateAssetInput, KnowledgeAsset } from "./types";

let assets: KnowledgeAsset[] = [...seedAssets];

const createId = (title: string) => {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 36);

  return `asset-${slug || "item"}-${Date.now().toString(36)}`;
};

export function getAssets() {
  return [...assets].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
  );
}

export function addAsset(input: CreateAssetInput) {
  const cleanTitle = input.title.trim();
  const cleanContent = input.content.trim();
  const cleanTags = input.tags
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag, index, list) => list.indexOf(tag) === index);

  const asset: KnowledgeAsset = {
    id: createId(cleanTitle),
    title: cleanTitle,
    content: cleanContent,
    tags: cleanTags,
    createdAt: new Date().toISOString()
  };

  assets = [asset, ...assets];
  return asset;
}
