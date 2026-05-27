const POSITION_DICTIONARY = [
  "Chủ tịch",
  "Phó chủ tịch",
  "Trưởng ban truyền thông",
  "Trưởng ban đối ngoại",
  "Trưởng ban sự kiện",
  "Trưởng ban nhân sự",
  "Bí thư",
  "Phó bí thư",
  "Ủy viên"
];

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizePosition(position: string): string {
  const cleaned = normalizeText(position);

  for (const item of POSITION_DICTIONARY) {
    const normalizedItem = normalizeText(item);

    if (
      cleaned.includes(normalizedItem) ||
      normalizedItem.includes(cleaned)
    ) {
      return item;
    }
  }

  return position.trim();
}