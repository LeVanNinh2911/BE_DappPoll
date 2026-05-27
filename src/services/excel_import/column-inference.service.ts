import { COLUMN_ALIASES } from "./constants";
import type { CanonicalColumnKey } from "./types";
import {
  cleanText,
  looksLikeImageUrl,
  looksLikePersonName,
  looksLikePositionValue,
  normalizeText
} from "./utils";

export function mapHeaderToCanonical(headers: string[]) {
  const mapping: Partial<Record<CanonicalColumnKey, number>> = {};
  const detectedColumns: Partial<Record<CanonicalColumnKey, string>> = {};
  const usedIndexes = new Set<number>();

  // 1) Exact match trước
  for (const [canonicalKey, aliases] of Object.entries(COLUMN_ALIASES) as [
    CanonicalColumnKey,
    string[]
  ][]) {
    for (let index = 0; index < headers.length; index++) {
      if (usedIndexes.has(index)) continue;

      const normalizedHeader = normalizeText(headers[index]);

      if (aliases.includes(normalizedHeader)) {
        mapping[canonicalKey] = index;
        detectedColumns[canonicalKey] = headers[index];
        usedIndexes.add(index);
        break;
      }
    }
  }

  // 2) Fuzzy match sau (nhưng vẫn không cho trùng cột)
  for (const [canonicalKey, aliases] of Object.entries(COLUMN_ALIASES) as [
    CanonicalColumnKey,
    string[]
  ][]) {
    if (mapping[canonicalKey] !== undefined) continue;

    for (let index = 0; index < headers.length; index++) {
      if (usedIndexes.has(index)) continue;

      const normalizedHeader = normalizeText(headers[index]);

      if (aliases.some((alias) => normalizedHeader.includes(alias))) {
        mapping[canonicalKey] = index;
        detectedColumns[canonicalKey] = headers[index];
        usedIndexes.add(index);
        break;
      }
    }
  }

  return { mapping, detectedColumns };
}

export function applyAIMapping(
  headers: string[],
  currentMapping: Partial<Record<CanonicalColumnKey, number>>,
  currentDetected: Partial<Record<CanonicalColumnKey, string>>,
  aiMapping: Partial<Record<CanonicalColumnKey, string>>
) {
  const finalMapping = { ...currentMapping };
  const finalDetected = { ...currentDetected };

  const usedIndexes = new Set<number>(Object.values(finalMapping).filter((v) => v !== undefined));

  for (const [key, headerName] of Object.entries(aiMapping) as [
    CanonicalColumnKey,
    string
  ][]) {
    if (!headerName) continue;
    if (finalMapping[key] !== undefined) continue;

    const index = headers.findIndex(
      (h) => normalizeText(h) === normalizeText(headerName)
    );

    if (index !== -1 && !usedIndexes.has(index)) {
      finalMapping[key] = index;
      finalDetected[key] = headers[index];
      usedIndexes.add(index);
    }
  }

  return { finalMapping, finalDetected };
}

export function inferPositionColumnFromData(
  headers: string[],
  rows: any[][]
): number | undefined {
  let bestIndex: number | undefined;
  let bestScore = -1;

  for (let col = 0; col < headers.length; col++) {
    let score = 0;

    for (let r = 0; r < Math.min(rows.length, 10); r++) {
      const value = cleanText(rows[r]?.[col]);
      if (!value) continue;

      if (looksLikePositionValue(value)) score += 4;
      if (value.length < 35) score += 0.5;
      if (!looksLikeImageUrl(value) && !looksLikePersonName(value) && value.length < 50) {
        score += 0.5;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestIndex = col;
    }
  }

  return bestScore >= 4 ? bestIndex : undefined;
}

export function inferCandidateNameColumnFromData(
  headers: string[],
  rows: any[][]
): number | undefined {
  let bestIndex: number | undefined;
  let bestScore = -1;

  for (let col = 0; col < headers.length; col++) {
    let score = 0;

    for (let r = 0; r < Math.min(rows.length, 10); r++) {
      const value = cleanText(rows[r]?.[col]);
      if (!value) continue;

      if (looksLikePersonName(value)) score += 3;
      if (value.length < 40) score += 0.5;
      if (!looksLikeImageUrl(value)) score += 0.3;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIndex = col;
    }
  }

  return bestScore >= 4 ? bestIndex : undefined;
}

export function inferDescriptionColumnFromData(
  headers: string[],
  rows: any[][]
): number | undefined {
  let bestIndex: number | undefined;
  let bestScore = -1;

  for (let col = 0; col < headers.length; col++) {
    let score = 0;

    for (let r = 0; r < Math.min(rows.length, 10); r++) {
      const value = cleanText(rows[r]?.[col]);
      if (!value) continue;

      if (value.length > 80) score += 3;
      if (value.length > 150) score += 2;
      if (!looksLikeImageUrl(value)) score += 0.3;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIndex = col;
    }
  }

  return bestScore >= 4 ? bestIndex : undefined;
}

export function inferImageColumnFromData(
  headers: string[],
  rows: any[][]
): number | undefined {
  let bestIndex: number | undefined;
  let bestScore = -1;

  for (let col = 0; col < headers.length; col++) {
    let score = 0;

    for (let r = 0; r < Math.min(rows.length, 10); r++) {
      const value = cleanText(rows[r]?.[col]);
      if (!value) continue;

      if (looksLikeImageUrl(value)) score += 5;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIndex = col;
    }
  }

  return bestScore >= 5 ? bestIndex : undefined;
}