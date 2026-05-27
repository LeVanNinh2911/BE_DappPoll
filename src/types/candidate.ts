export interface RawCandidateRow {
  position: string;
  candidateName: string;
  description: string;
}

export interface AiCandidateResult {
  position: string;
  candidateName: string;
  summary: string;
  isValid: boolean;
  warnings: string[];
  source: "rule-based" | "ai";
}