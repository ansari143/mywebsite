// Builds the assistant once per server instance from environment settings and the data
// files in data/assistant (bundled with the function; see next.config.js).

import { readFileSync } from "node:fs";
import path from "node:path";
import { configUnavailableReason, loadSettings } from "@/lib/assistant/config";
import { ContentIndex, type RawContentIndex } from "@/lib/assistant/content";
import { createPgDb } from "@/lib/assistant/db";
import { AiGateway, OfflineGateway } from "@/lib/assistant/gateway";
import { OpenAIModelClient } from "@/lib/assistant/llm";
import { QuestionBank, type RawQuestionBank } from "@/lib/assistant/questions";
import { createAssistant } from "@/lib/assistant/service";
import { MemoryLimits, SqlStore } from "@/lib/assistant/store";

export const DATA_DIR = path.join(process.cwd(), "data", "assistant");

let instance: Promise<ReturnType<typeof createAssistant>> | null = null;

async function build() {
  const settings = loadSettings();
  const index = new ContentIndex(JSON.parse(readFileSync(path.join(DATA_DIR, "content-index.json"), "utf8")) as RawContentIndex);
  const bank = new QuestionBank(JSON.parse(readFileSync(path.join(DATA_DIR, "question-bank.json"), "utf8")) as RawQuestionBank);
  const store = settings.databaseUrl ? new SqlStore(createPgDb(settings.databaseUrl)) : null;
  if (store && settings.initialTotalAllowanceUsd > 0) {
    // Added once ever; later starts find it already seeded.
    await store.seedInitialAllowance(settings.initialTotalAllowanceUsd).catch(() => undefined);
  }
  const gateway = store ? new AiGateway(settings, store, () => new OpenAIModelClient(settings)) : new OfflineGateway(configUnavailableReason(settings) ?? "no_database");
  return createAssistant({ settings, index, bank, gateway, store, limits: store ?? new MemoryLimits() });
}

export function getAssistant() {
  instance ??= build().catch((error) => {
    instance = null;
    throw error;
  });
  return instance;
}
