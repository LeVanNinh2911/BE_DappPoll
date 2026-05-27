import { groq } from "../config/groq";

export type CanonicalColumnKey =
  | "positionName"
  | "candidateName"
  | "candidateDescription"
  | "candidateImage";

export async function guessColumnsWithAI(
  headers: string[],
  sampleRows: any[][]
): Promise<Partial<Record<CanonicalColumnKey, string>>> {
  const prompt = `
Bạn là AI chuyên phân tích file Excel dùng cho hệ thống bầu cử.

Nhiệm vụ:
Từ danh sách tiêu đề cột (headers) và dữ liệu mẫu (sample rows),
hãy xác định cột nào tương ứng với các trường chuẩn sau:

- positionName
- candidateName
- candidateDescription
- candidateImage

Giải thích ngữ nghĩa:
- positionName: tên vị trí/chức vụ/vai trò mà ứng viên tranh cử
  Ví dụ: Chủ tịch, Bí thư, Phó chủ tịch, Trưởng ban,...
- candidateName: tên đầy đủ của ứng viên
- candidateDescription: mô tả/tiểu sử/giới thiệu ứng viên, thường là đoạn văn dài
- candidateImage: link ảnh / URL ảnh / avatar / photo

Headers:
${JSON.stringify(headers, null, 2)}

Sample rows:
${JSON.stringify(sampleRows, null, 2)}

Yêu cầu cực kỳ quan trọng:
- Chỉ trả về JSON hợp lệ
- Không giải thích thêm
- Nếu không chắc cột nào thì để chuỗi rỗng ""
- Chỉ được chọn giá trị từ chính headers đã cho

Ví dụ output:
{
  "positionName": "Vị trí",
  "candidateName": "Họ và tên",
  "candidateDescription": "Mô tả",
  "candidateImage": "Link ảnh"
}
`;

  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "Bạn là AI chuyên ánh xạ cột Excel sang schema chuẩn. Chỉ trả về JSON hợp lệ."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0
    });

    const raw = response.choices[0]?.message?.content?.trim() || "{}";

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return {};

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      positionName: parsed.positionName || "",
      candidateName: parsed.candidateName || "",
      candidateDescription: parsed.candidateDescription || "",
      candidateImage: parsed.candidateImage || ""
    };
  } catch (error) {
    console.error("AI column mapping failed:", error);
    return {};
  }
}