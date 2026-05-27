import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

export const groq = new Groq({
  apiKey: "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"
});