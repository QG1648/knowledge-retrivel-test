import type { AskResponse, RetrievalResult } from "./types";
import { getAssets } from "./assetStore";
import { retrieveAssets } from "./retrieval";

const NO_RESULT_ANSWER =
  "我没有在当前知识资产中检索到足够相关的信息，因此无法给出可靠回答。你可以补充更多知识资产后再提问。";

const buildAnswer = (query: string, sources: RetrievalResult[]) => {
  if (sources.length === 0) {
    return NO_RESULT_ANSWER;
  }

  const sourceSummary = sources
    .map((source, index) => {
      const terms =
        source.matchedTerms.length > 0
          ? `命中关键词：${source.matchedTerms.join("、")}`
          : "命中关键词：无";

      return `${index + 1}. ${source.title}：${source.snippet}（${terms}，score=${source.score}）`;
    })
    .join("\n");

  return [
    `针对“${query}”，我基于当前知识资产检索到 ${sources.length} 条相关信息。`,
    "综合这些资料，可以得到如下回答：",
    sourceSummary,
    "以上回答仅基于当前知识库内容生成，建议在正式业务场景中结合权限、来源可信度和人工复核。"
  ].join("\n\n");
};

async function callDashscope(prompt: string) {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  console.log("调用 Dashscope，API Key 存在：", !!apiKey);
  
  if (!apiKey) {
    console.warn("❌ DASHSCOPE_API_KEY 未设置，请在 .env.local 文件中配置");
    return null;
  }

  const endpoint = process.env.DASHSCOPE_ENDPOINT || "https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation";

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "qwen-turbo",
        input: {
          messages: [
            {
              role: "user",
              content: prompt
            }
          ]
        },
        parameters: {
          max_tokens: 2000,
          temperature: 0.7
        }
      })
    });

    if (!res.ok) {
      console.error(`❌ Dashscope API 错误: ${res.status} ${res.statusText}`);
      const errorData = await res.text();
      console.error("错误响应内容：", errorData);
      return null;
    }

    const data = await res.json();
    console.log("📤 Dashscope 完整响应：", JSON.stringify(data, null, 2));
    
    // 检查是否被截断
    const finishReason = data?.output?.choices?.[0]?.finish_reason;
    if (finishReason === "length") {
      console.warn("⚠️ 输出被截断（length）- 需要增加 max_tokens");
    }
    
    // Dashscope 通常返回: { output: { choices: [{ message: { content: '...' } }] } }
    const content = data?.output?.choices?.[0]?.message?.content ?? 
                   data?.output?.text ?? 
                   data?.text ?? 
                   data?.result?.text;
    
    if (!content) {
      console.warn("⚠️ Dashscope 返回的响应中找不到文本内容，完整响应：", JSON.stringify(data));
      return null;
    }
    
    console.log("✅ LLM 返回内容长度：", content.length, "字符");
    return typeof content === "string" ? content.trim() : null;
  } catch (error) {
    console.error("❌ 调用 Dashscope 异常：", error);
    return null;
  }
}

export async function askAgent(query: string): Promise<AskResponse> {
  const retrievedAssets = retrieveAssets(query, getAssets(), 3);

  // if (retrievedAssets.length === 0) {
  //   const finalAnswer = buildAnswer(query, retrievedAssets);
  //   return {
  //     answer: finalAnswer,
  //     sources: retrievedAssets,
  //     trace: { query, retrievedAssets, finalAnswer }
  //   };
  // }
  console.log("检索到的相关知识资产：", retrievedAssets);
  const sourcesText = retrievedAssets
    .map(
      (s, i) => `${i + 1}. ${s.title}\n${s.snippet}\n命中关键词：${s.matchedTerms.join("、") || "无"}`
    )
    .join("\n\n");

  const userPrompt = `用户问题：${query}\n\n可用来源：\n${sourcesText}\n\n请基于以上来源回答问题，仅使用来源信息，回答时在文末列出引用来源编号。`;
  // console.log("用户提示：", userPrompt);
  const llmAnswer = await callDashscope(userPrompt);
  // console.log("LLM回答：", llmAnswer);
  const finalAnswer = llmAnswer ?? buildAnswer(query, retrievedAssets);

  return {
    answer: finalAnswer,
    sources: retrievedAssets,
    trace: { query, retrievedAssets, finalAnswer }
  };
}
