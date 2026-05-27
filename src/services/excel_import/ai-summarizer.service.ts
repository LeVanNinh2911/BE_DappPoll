import { groq } from "../../config/groq";


export async function summarizeIfNeeded(
  text: string,
  type: "position" | "candidate"
) {
  if (!text || text.trim().length < 120) {
    return text || "";
  }

  const prompt = `
Hãy tóm tắt ngắn gọn nội dung sau bằng ngôn ngữ tự nhiên.

Yêu cầu:
- Chỉ giữ lại ý chính
- Nếu là candidate: giữ tên, vai trò, kinh nghiệm nổi bật
- Viết tối đa 1-2 câu
- Giữ nguyên ngôn ngữ phát hiện của tôi dung
- Không bịa thêm thông tin
- Loại: ${type}

Nội dung:
${text}
`;

  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: "Bạn là AI chuyên tóm tắt dữ liệu bầu cử."
      },
      {
        role: "user",
        content: prompt
      }
    ],
    temperature: 0.2
  });

  return response.choices[0]?.message?.content?.trim() || text;
}