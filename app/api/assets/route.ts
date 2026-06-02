import { NextResponse } from "next/server";
import { addAsset, getAssets } from "@/lib/assetStore";
import type { CreateAssetInput } from "@/lib/types";

const parseTags = (tags: unknown) => {
  if (!Array.isArray(tags)) {
    return [];
  }

  return tags
    .filter((tag): tag is string => typeof tag === "string")
    .map((tag) => tag.trim())
    .filter(Boolean);
};

export async function GET() {
  return NextResponse.json({ assets: getAssets() });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<CreateAssetInput>;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const content =
      typeof body.content === "string" ? body.content.trim() : "";
    const tags = parseTags(body.tags);

    if (!title) {
      return NextResponse.json(
        { error: "Title is required." },
        { status: 400 }
      );
    }

    if (!content) {
      return NextResponse.json(
        { error: "Content is required." },
        { status: 400 }
      );
    }

    const asset = addAsset({ title, content, tags });

    return NextResponse.json({ asset }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }
}
