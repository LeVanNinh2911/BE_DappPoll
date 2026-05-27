import { GARBAGE_VALUES } from "./constants";
import type { CanonicalColumnKey, NormalizedRow } from "./types";
import { cleanText, looksLikeImageUrl } from "./utils";

export function rowToNormalized(
  row: any[],
  mapping: Partial<Record<CanonicalColumnKey, number>>
): NormalizedRow {
  const getValue = (key: CanonicalColumnKey) => {
    const index = mapping[key];
    if (index === undefined) return "";
    return cleanText(row[index]);
  };

  return {
    positionName: getValue("positionName"),
    positionDescription: getValue("positionDescription"),
    candidateName: getValue("candidateName"),
    candidateDescription: getValue("candidateDescription"),
    candidateImage: getValue("candidateImage")
  };
}

export function isGarbageRow(row: NormalizedRow): boolean {
  const joined = [
    row.positionName,
    row.candidateName,
    row.candidateDescription,
    row.candidateImage
  ]
    .join(" ")
    .toLowerCase()
    .trim();

  if (!joined) return true;
  return GARBAGE_VALUES.includes(joined);
}

export function detectRowWarnings(row: NormalizedRow): string[] {
  const warnings: string[] = [];

  if (!row.positionName) warnings.push("Missing position name");
  if (!row.candidateName) warnings.push("Missing candidate name");
  if (row.candidateImage && !looksLikeImageUrl(row.candidateImage)) {
    warnings.push("Candidate image may not be a valid URL");
  }

  return warnings;
}

export function fillDownGroupedValues(
  rows: (NormalizedRow & { rowWarnings: string[] })[]
): (NormalizedRow & { rowWarnings: string[] })[] {
  let lastPositionName = "";

  return rows.map((row) => {
    const currentPosition = row.positionName?.trim();

    if (currentPosition) {
      lastPositionName = currentPosition;
    } else if (lastPositionName) {
      row.positionName = lastPositionName;
      row.rowWarnings = row.rowWarnings.filter((w) => w !== "Missing position name");
    }

    return row;
  });
}