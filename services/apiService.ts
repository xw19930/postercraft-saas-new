import { GenerationConfig } from "../types";
// 将原本的直连 service 删除，替换为单一职责发给我们代理服务器的函数
import { authFetch } from "../utils/authUtils";
import { getSystemPrompt } from "../utils/systemPrompts";

// 定义输出规范
export interface AnalysisResult {
  analysisReport: string;
  prompts: {
    heroShot: string;
    lifestyle: string;
    processConcept: string;
    detail01: string;
    detail02: string;
    detail03: string;
    detail04: string;
    brandStory: string;
    specifications: string;
    usageGuide: string;
  };
}

// ==========================================
// 1. 分析图片并生成提示词 (Gemini Pro/Flash Vision)
// ==========================================
export const analyzeImageAndGeneratePromptsUnified = async (
  base64Image: string,
  mimeType: string,
  options?: {
    brandName?: string;
    customRequirements?: string;
    language?: string;
    visualStyle?: string;
    typographyStyle?: string;
    aspectRatio?: string;
  }
): Promise<AnalysisResult> => {

  const systemPromptStr = getSystemPrompt(
    options?.brandName,
    options?.customRequirements,
    options?.language,
    options?.visualStyle,
    options?.typographyStyle,
    options?.aspectRatio
  );

  const payload = {
    endpoint_path: "/v1beta/models/gemini-2.0-flash-exp:generateContent",
    contents: [
      {
        parts: [
          { text: systemPromptStr },
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.8,
      topP: 0.95,
      topK: 64,
      maxOutputTokens: 8192,
      responseMimeType: "application/json",
    },
  };

  const response = await authFetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
     const errData = await response.json();
     throw new Error(errData.error || "Generation failed");
  }

  const resultData = await response.json();

  const textContent = resultData.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!textContent) {
     throw new Error("Received empty generation from model");
  }

  try {
     const parsed = JSON.parse(textContent);
     return parsed;
  } catch(e) {
      const jsonMatch = textContent.match(/`(?:json)?\s*([\s\S]*?)\s*`/i);
      if (jsonMatch && jsonMatch[1]) {
        try {
           return JSON.parse(jsonMatch[1]);
        } catch { /* ignore */ }
      }
      throw new Error("Failed to parse AI response into standard AnalysisResult structure.");
  }
};

// ==========================================
// 2. 补回丢失的函数：根据提示词生成图像 (如 Imagen 3)
// ==========================================
export const generateImageContentUnified = async (
  prompt: string,
  aspectRatio: string,
  config?: GenerationConfig
) => {
  // 构造发给后端代理的 Payload (针对 Imagen 等生图模型)
  const payload = {
    endpoint_path: "/v1/models/imagen-3.0-generate-001:predict", // 或者你实际使用的生图 endpoint
    instances: [
      {
        prompt: prompt
      }
    ],
    parameters: {
      sampleCount: 1,
      aspectRatio: aspectRatio || "1:1"
    }
  };

  const response = await authFetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || "Image generation failed");
  }

  // 返回生图结果供 App.tsx 处理
  return await response.json();
};