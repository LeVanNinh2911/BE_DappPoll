import { RawCandidateRow } from "../../types/candidate";

export function buildCandidatePrompt(row: RawCandidateRow) {
  return `
Bạn là AI xử lý dữ liệu ứng viên cho hệ thống bầu cử ElectionPoll.

NHIỆM VỤ:
1. Chuẩn hóa tên ứng viên nếu có thể.
2. Chuẩn hóa tên vị trí ứng cử nếu có thể.
3. Tóm tắt mô tả thành 1-2 câu ngắn gọn, chuyên nghiệp, dễ hiểu.
4. Loại bỏ dữ liệu rác, ký tự vô nghĩa, spam.
5. KHÔNG bịa thêm thông tin không có trong dữ liệu đầu vào.
6. Nếu không chắc chắn, hãy để chuỗi rỗng "" và thêm cảnh báo.
7. Nếu mô tả quá ngắn hoặc vô nghĩa, hãy đánh dấu cảnh báo.

QUAN TRỌNG:
- CHỈ TRẢ VỀ JSON THUẦN
- KHÔNG markdown
- KHÔNG giải thích thêm
- KHÔNG dùng \`\`\`

SCHEMA JSON:
{
  "position": "string",
  "candidateName": "string",
  "summary": "string",
  "isValid": true,
  "warnings": ["string"]
}

DỮ LIỆU ĐẦU VÀO:
position: "${row.position}"
candidateName: "${row.candidateName}"
description: "${row.description}"
`;
}