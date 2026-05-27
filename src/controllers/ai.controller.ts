import { Request, Response } from "express";
import { processCandidate } from "../ai/services/ai.service";
import { RawCandidateRow } from "../types/candidate";
import { groq } from "../config/groq";
import { importExcelSmart } from "../services/excel_import";

export async function processCandidatesController(req: Request, res: Response) {
  try {
    const rows: RawCandidateRow[] = req.body.rows || [];

    if (!Array.isArray(rows)) {
      return res.status(400).json({
        success: false,
        message: "rows must be an array"
      });
    }

    const results = await Promise.all(rows.map((row) => processCandidate(row)));

    return res.json({
      success: true,
      total: results.length,
      data: results
    });
  } catch (error) {
    console.error("Controller error:", error);

    return res.status(500).json({
      success: false,
      message: "AI processing failed"
    });
  }
}

export const summarizeText = async (req: Request, res: Response) => {
  try {
    const { text, type } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({
        success: false,
        message: "text is required"
      });
    }

    const prompt = `
Bạn là AI hỗ trợ hệ thống bầu cử.

Hãy tóm tắt nội dung sau thành 1-2 câu ngắn gọn, rõ ràng, chuyên nghiệp.

Yêu cầu:
- Giữ lại thông tin quan trọng
- Nếu là ứng viên, ưu tiên: tên, chức vụ, kinh nghiệm, điểm nổi bật
- Nếu là vị trí/chức vụ, ưu tiên: trách nhiệm chính
- Bỏ thông tin thừa, lan man
- Viết bằng tiếng Việt tự nhiên
- Loại dữ liệu: ${type || "general"}

Nội dung:
${text}
`;

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content: "Bạn là AI chuyên tóm tắt dữ liệu cho hệ thống bầu cử."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.2
    });

    return res.json({
      success: true,
      original: text,
      summarized: response.choices[0]?.message?.content || ""
    });
  } catch (error) {
    console.error("Summarize error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to summarize text"
    });
  }
};

export const importExcelWithAI = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Excel file is required"
      });
    }

    const result = await importExcelSmart(req.file.path);

    if (!result.data.length) {
      return res.status(400).json({
        success: false,
        message:
          "Không tìm thấy dữ liệu hợp lệ. Vui lòng kiểm tra lại file Excel hoặc tiêu đề cột.",
        warnings: result.warnings,
        confidence: result.confidence,
        detectedSheet: result.detectedSheet,
        detectedHeaderRow: result.detectedHeaderRow,
        detectedColumns: result.detectedColumns
      });
    }

    return res.json({
      success: true,
      totalPositions: result.totalPositions,
      totalCandidates: result.totalCandidates,
      data: result.data,
      warnings: result.warnings,
      confidence: result.confidence,
      detectedSheet: result.detectedSheet,
      detectedHeaderRow: result.detectedHeaderRow,
      detectedColumns: result.detectedColumns
    });
  } catch (error: any) {
    console.error("Import Excel AI error:", error);
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to import and summarize Excel file"
    });
  }
};