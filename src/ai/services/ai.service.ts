import { groq } from "../../config/groq";
import { AiCandidateResult, RawCandidateRow } from "../../types/candidate";
import { buildCandidatePrompt } from "../prompts/candidatePrompt";
import {
  preValidateCandidate,
  shouldUseAI
} from "../validators/candidateValidator";

const aiCache = new Map<string, AiCandidateResult>();

function safeJsonParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error("Invalid JSON");
  }
}

export async function processCandidate(
  row: RawCandidateRow
): Promise<AiCandidateResult> {
  const pre = preValidateCandidate(row);

  const cacheKey = JSON.stringify({
    position: pre.position,
    candidateName: pre.candidateName,
    description: pre.description
  });

  if (aiCache.has(cacheKey)) {
    return aiCache.get(cacheKey)!;
  }

  // Nếu dữ liệu quá rác thì reject luôn
  if (
    pre.warnings.includes("Tên ứng viên không hợp lệ") &&
    pre.warnings.includes("Vị trí ứng cử không hợp lệ") &&
    pre.warnings.includes("Mô tả không đủ thông tin")
  ) {
    const invalidResult: AiCandidateResult = {
      position: "",
      candidateName: "",
      summary: "",
      isValid: false,
      warnings: pre.warnings,
      source: "rule-based"
    };

    aiCache.set(cacheKey, invalidResult);
    return invalidResult;
  }

  // Nếu không cần AI thì xử lý rule-based luôn
  if (!shouldUseAI(pre)) {
    const simpleSummary =
      pre.description.length > 160
        ? pre.description.slice(0, 157) + "..."
        : pre.description;

    const ruleResult: AiCandidateResult = {
      position: pre.position,
      candidateName: pre.candidateName,
      summary: simpleSummary,
      isValid: pre.warnings.length === 0,
      warnings: pre.warnings,
      source: "rule-based"
    };

    aiCache.set(cacheKey, ruleResult);
    return ruleResult;
  }

  // Nếu cần AI
  const prompt = buildCandidatePrompt({
    position: pre.position,
    candidateName: pre.candidateName,
    description: pre.description
  });

  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content: "Bạn là AI xử lý dữ liệu ứng viên cho hệ thống bầu cử."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const content = response.choices[0]?.message?.content || "{}";
    const parsed = safeJsonParse(content);

    const aiResult: AiCandidateResult = {
      position: parsed.position || pre.position || "",
      candidateName: parsed.candidateName || pre.candidateName || "",
      summary:
        parsed.summary ||
        (pre.description.length > 160
          ? pre.description.slice(0, 157) + "..."
          : pre.description),
      isValid: parsed.isValid ?? pre.warnings.length === 0,
      warnings: [...new Set([...(parsed.warnings || []), ...pre.warnings])],
      source: "ai"
    };

    aiCache.set(cacheKey, aiResult);
    return aiResult;
  } catch (error) {
    console.error("AI processing error:", error);

    const fallbackResult: AiCandidateResult = {
      position: pre.position,
      candidateName: pre.candidateName,
      summary:
        pre.description.length > 160
          ? pre.description.slice(0, 157) + "..."
          : pre.description,
      isValid: pre.warnings.length === 0,
      warnings: [...pre.warnings, "AI xử lý thất bại, đã dùng fallback"],
      source: "rule-based"
    };

    aiCache.set(cacheKey, fallbackResult);
    return fallbackResult;
  }
}