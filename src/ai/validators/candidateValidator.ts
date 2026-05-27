import { RawCandidateRow } from "../../types/candidate";
import { normalizePosition } from "../../utils/positionNormalizer";

export function cleanCandidateName(raw: string): string {
  if (!raw) return "";

  let name = raw.trim();

  // bỏ số và ký tự lạ nhưng giữ dấu tiếng Việt
  name = name.replace(/[^\p{L}\s]/gu, " ");
  name = name.replace(/\s+/g, " ").trim();

  return name;
}

export function isValidCandidateName(name: string): boolean {
  if (!name) return false;
  if (name.length < 2 || name.length > 50) return false;
  if (!/^[\p{L}\s]+$/u.test(name)) return false;

  const words = name.split(" ");
  return words.length >= 2;
}

export function cleanPosition(raw: string): string {
  if (!raw) return "";

  let position = raw.trim();
  position = position.replace(/[^\p{L}\p{N}\s]/gu, " ");
  position = position.replace(/\s+/g, " ").trim();

  return normalizePosition(position);
}

export function isValidPosition(position: string): boolean {
  if (!position) return false;
  return position.length >= 3 && position.length <= 100;
}

export function cleanDescription(raw: string): string {
  if (!raw) return "";

  let desc = raw.trim();
  desc = desc.replace(/\s+/g, " ").trim();

  return desc;
}

export function isUsefulDescription(desc: string): boolean {
  if (!desc) return false;
  if (desc.length < 20) return false;

  const letters = (desc.match(/\p{L}/gu) || []).length;
  return letters >= 15;
}

export function shouldUseAI(row: RawCandidateRow): boolean {
  if (row.description.length > 180) return true;
  if (/[0-9!@#$%^&*()_+=\[\]{};:'",.<>/?\\|`~]/.test(row.candidateName)) return true;
  if (row.position.length > 40) return true;

  return false;
}

export function preValidateCandidate(row: RawCandidateRow) {
  const warnings: string[] = [];

  const candidateName = cleanCandidateName(row.candidateName);
  const position = cleanPosition(row.position);
  const description = cleanDescription(row.description);

  if (!isValidCandidateName(candidateName)) {
    warnings.push("Tên ứng viên không hợp lệ");
  }

  if (!isValidPosition(position)) {
    warnings.push("Vị trí ứng cử không hợp lệ");
  }

  if (!isUsefulDescription(description)) {
    warnings.push("Mô tả không đủ thông tin");
  }

  return {
    candidateName,
    position,
    description,
    warnings
  };
}