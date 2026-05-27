import { POSITION_KEYWORDS } from "./constants";

export function normalizeText(value: any): string {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[_-]+/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, "");
}

export function cleanText(value: any): string {
  return String(value || "").trim();
}

export function isLikelyEmptyRow(row: any[]): boolean {
  return row.every((cell) => cleanText(cell) === "");
}

export function looksLikeImageUrl(value: string): boolean {
  if (!value) return false;
  return /^(https?:\/\/|ipfs:\/\/|data:image\/)/i.test(value);
}

export function looksLikePositionValue(value: string): boolean {
  const text = normalizeText(value);
  if (!text) return false;

  return POSITION_KEYWORDS.some((k) => text.includes(normalizeText(k)));
}

export function looksLikePersonName(value: string): boolean {
  const text = cleanText(value);
  if (!text) return false;

  if (looksLikeImageUrl(text)) return false;
  if (text.length > 60) return false;

  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 2 || words.length > 6) return false;

  const validWordCount = words.filter((w) => /^[\p{L}]/u.test(w)).length;
  return validWordCount >= 2;
}