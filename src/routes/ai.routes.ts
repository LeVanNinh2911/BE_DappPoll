import { Router } from "express";
import {
  processCandidatesController,
  summarizeText,
  importExcelWithAI,
} from "../controllers/ai.controller";
import { upload } from "../middlewares/upload";

const router = Router();

router.post("/process-candidates", processCandidatesController);
router.post("/summarize", summarizeText);
router.post("/import-excel", upload.single("file"), importExcelWithAI);

export default router;