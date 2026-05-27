export type CanonicalColumnKey =
  | "positionName"
  | "candidateName"
  | "positionDescription"
  | "candidateDescription"
  | "candidateImage";

export type NormalizedRow = {
  positionName: string;
  positionDescription: string;
  candidateName: string;
  candidateDescription: string;
  candidateImage: string;
};

export type ImportedCandidate = {
  name: string;
  description: string;
  image: string;
  errors?: string[];
};

export type ImportedPosition = {
  positionName: string;
  positionDescription?: string;
  candidates: ImportedCandidate[];
};

export type SmartImportResult = {
  totalPositions: number;
  totalCandidates: number;
  data: ImportedPosition[];
  warnings: string[];
  confidence: number;
  detectedSheet: string;
  detectedHeaderRow: number;
  detectedColumns: Partial<Record<CanonicalColumnKey, string>>;
};