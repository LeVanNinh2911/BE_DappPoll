import XLSX from "xlsx";
import fs from "fs";
import { readSheetData } from "./excel-reader.service";
import { chooseBestSheet, findBestHeaderRow } from "./header-detector.service";
import {
  applyAIMapping,
  inferCandidateNameColumnFromData,
  inferDescriptionColumnFromData,
  inferImageColumnFromData,
  inferPositionColumnFromData,
  mapHeaderToCanonical,
  
} from "./column-inference.service";
import {
  detectRowWarnings,
  fillDownGroupedValues,
  isGarbageRow,
  rowToNormalized
} from "./row-normalizer.service";
import { summarizeIfNeeded } from "./ai-summarizer.service";
import { cleanText, isLikelyEmptyRow } from "./utils";
import type { ImportedPosition, NormalizedRow, SmartImportResult } from "./types";
import { guessColumnsWithAI } from "../ai-column-mapper.service";

function calculateConfidence(params: {
  totalRows: number;
  validRows: number;
  mappedColumnsCount: number;
  usedAI: boolean;
}) {
  const { totalRows, validRows, mappedColumnsCount, usedAI } = params;

  let confidence = 0;

  if (mappedColumnsCount >= 3) confidence += 0.35;
  if (mappedColumnsCount >= 4) confidence += 0.25;

  if (totalRows > 0) {
    const ratio = validRows / totalRows;
    confidence += Math.min(ratio, 1) * 0.3;
  }

  if (!usedAI) confidence += 0.1;

  return Math.min(Number(confidence.toFixed(2)), 1);
}

export async function importExcelSmart(filePath: string): Promise<SmartImportResult> {
  const warnings: string[] = [];

  try {
    const workbook = XLSX.readFile(filePath);

    const bestSheetName = chooseBestSheet(workbook);
    const worksheet = workbook.Sheets[bestSheetName];
    const sheetData = readSheetData(worksheet);

    if (!sheetData.length) {
      throw new Error("Excel file is empty");
    }

    const headerRowIndex = findBestHeaderRow(sheetData);
    const headers = (sheetData[headerRowIndex] || []).map((cell) => cleanText(cell));

    let { mapping, detectedColumns } = mapHeaderToCanonical(headers);

    let usedAI = false;
    const sampleRows = sheetData.slice(headerRowIndex + 1, headerRowIndex + 10);
    const mappedCountBeforeAI = Object.keys(mapping).length;

    if (mappedCountBeforeAI < 3) {
      usedAI = true;
      warnings.push("Một số cột được suy luận bằng AI vì tiêu đề không chuẩn.");

      const aiMapping = await guessColumnsWithAI(headers, sampleRows);
      const aiApplied = applyAIMapping(headers, mapping, detectedColumns, aiMapping);

      mapping = aiApplied.finalMapping;
      detectedColumns = aiApplied.finalDetected;
    }

    if (mapping.positionName === undefined) {
      const inferred = inferPositionColumnFromData(headers, sampleRows);
      if (inferred !== undefined) {
        mapping.positionName = inferred;
        detectedColumns.positionName = headers[inferred];
        warnings.push("Cột vị trí được suy luận từ dữ liệu mẫu.");
      }
    }

    if (mapping.candidateName === undefined) {
      const inferred = inferCandidateNameColumnFromData(headers, sampleRows);
      if (inferred !== undefined) {
        mapping.candidateName = inferred;
        detectedColumns.candidateName = headers[inferred];
        warnings.push("Cột tên ứng viên được suy luận từ dữ liệu mẫu.");
      }
    }

    if (mapping.candidateDescription === undefined) {
      const inferred = inferDescriptionColumnFromData(headers, sampleRows);
      if (inferred !== undefined) {
        mapping.candidateDescription = inferred;
        detectedColumns.candidateDescription = headers[inferred];
        warnings.push("Cột mô tả được suy luận từ dữ liệu mẫu.");
      }
    }

    if (mapping.candidateImage === undefined) {
      const inferred = inferImageColumnFromData(headers, sampleRows);
      if (inferred !== undefined) {
        mapping.candidateImage = inferred;
        detectedColumns.candidateImage = headers[inferred];
        warnings.push("Cột ảnh được suy luận từ dữ liệu mẫu.");
      }
    }

    console.log("Detected sheet:", bestSheetName);
    console.log("Detected header row:", headerRowIndex);
    console.log("Detected headers:", headers);
    console.log("Mapped columns:", detectedColumns);

    const normalizedRows: (NormalizedRow & { rowWarnings: string[] })[] = [];

    for (let i = headerRowIndex + 1; i < sheetData.length; i++) {
      const row = sheetData[i];
      if (!row || isLikelyEmptyRow(row)) continue;

      const normalized = rowToNormalized(row, mapping);

      if (isGarbageRow(normalized)) continue;
      if (!normalized.candidateName && !normalized.positionName) continue;

      const rowWarnings = detectRowWarnings(normalized);

      normalizedRows.push({
        ...normalized,
        rowWarnings
      });
    }

    const filledRows = fillDownGroupedValues(normalizedRows);

    const groupedMap = new Map<string, ImportedPosition>();

    for (const row of filledRows) {
      const positionKey = row.positionName || "Unknown Position";

      if (!groupedMap.has(positionKey)) {
        groupedMap.set(positionKey, {
          positionName: positionKey,
          candidates: []
        });
      }

      const summarizedCandidateDescription = await summarizeIfNeeded(
        row.candidateDescription,
        "candidate"
      );

      if (row.candidateName) {
        groupedMap.get(positionKey)?.candidates.push({
          name: row.candidateName,
          description: summarizedCandidateDescription,
          image: row.candidateImage,
          errors: row.rowWarnings.length ? row.rowWarnings : undefined
        });
      }
    }

    const data = Array.from(groupedMap.values()).filter(
      (position) => position.candidates.length > 0
    );

    const totalRows = Math.max(sheetData.length - (headerRowIndex + 1), 0);
    const validRows = filledRows.length;
    const mappedColumnsCount = Object.keys(mapping).length;

    if (!data.length) {
      warnings.push("Không tìm thấy dòng dữ liệu hợp lệ sau khi phân tích.");
    }

    if (mappedColumnsCount < 3) {
      warnings.push(
        "Độ tin cậy thấp: hệ thống không nhận diện được đủ số cột quan trọng."
      );
    }

    const confidence = calculateConfidence({
      totalRows,
      validRows,
      mappedColumnsCount,
      usedAI
    });

    return {
      totalPositions: data.length,
      totalCandidates: data.reduce((sum, pos) => sum + pos.candidates.length, 0),
      data,
      warnings,
      confidence,
      detectedSheet: bestSheetName,
      detectedHeaderRow: headerRowIndex,
      detectedColumns
    };
  } finally {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}