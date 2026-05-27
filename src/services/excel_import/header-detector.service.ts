import XLSX from "xlsx";
import { COLUMN_ALIASES } from "./constants";
import { isLikelyEmptyRow, normalizeText } from "./utils";
import { readSheetData } from "./excel-reader.service";

export function scoreHeaderRow(row: any[]): number {
  const normalizedCells = row.map(normalizeText);
  let score = 0;

  for (const cell of normalizedCells) {
    for (const aliases of Object.values(COLUMN_ALIASES)) {
      if (aliases.includes(cell)) score += 3;
      else if (aliases.some((alias) => cell.includes(alias))) score += 1;
    }
  }

  return score;
}

export function findBestHeaderRow(sheetData: any[][]): number {
  let bestIndex = 0;
  let bestScore = -1;

  for (let i = 0; i < Math.min(sheetData.length, 12); i++) {
    const row = sheetData[i];
    if (!row || isLikelyEmptyRow(row)) continue;

    const score = scoreHeaderRow(row);
    if (score > bestScore) {
      bestScore = score;
      bestIndex = i;
    }
  }

  return bestIndex;
}

export function scoreSheet(sheetData: any[][]): number {
  if (!sheetData.length) return 0;

  const headerIndex = findBestHeaderRow(sheetData);
  const headerRow = sheetData[headerIndex] || [];
  const headerScore = scoreHeaderRow(headerRow);
  const nonEmptyRows = sheetData.filter((row) => !isLikelyEmptyRow(row)).length;

  return headerScore * 5 + nonEmptyRows;
}

export function chooseBestSheet(workbook: XLSX.WorkBook) {
  let bestSheetName = workbook.SheetNames[0];
  let bestScore = -1;

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const sheetData = readSheetData(worksheet);
    const score = scoreSheet(sheetData);

    if (score > bestScore) {
      bestScore = score;
      bestSheetName = sheetName;
    }
  }

  return bestSheetName;
}