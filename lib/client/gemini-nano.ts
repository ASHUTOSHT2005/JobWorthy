import type { AnalyzeInput, AnalysisResponse } from "./analyze-api";
import { readResumeText } from "./local";
import { analyzeResume } from "@/lib/ai/analyze-resume";

type State = "available" | "downloadable" | "downloading" | "unavailable";
type Session = {
  prompt(
    text: string,
    options: {
      signal: AbortSignal;
      responseConstraint: Record<string, unknown>;
    },
  ): Promise<string>;
  destroy(): void;
};
type Nano = {
  availability(options: typeof languages): Promise<State>;
  create(
    options: typeof languages & {
      signal: AbortSignal;
      initialPrompts?: { role: "system"; content: string }[];
      monitor?: (target: EventTarget) => void;
    },
  ): Promise<Session>;
};

const languages = {
  expectedInputs: [{ type: "text", languages: ["en"] }],
  expectedOutputs: [{ type: "text", languages: ["en"] }],
};

export function chromeModel(): Nano | undefined {
  // Other browsers can expose a different model through the same Prompt API.
  const nav = navigator as Navigator & {
    userAgentData?: { brands: { brand: string }[] };
  };
  if (!nav.userAgentData?.brands.some(({ brand }) => brand === "Google Chrome"))
    return;
  return (window as Window & { LanguageModel?: Nano }).LanguageModel;
}

export async function nanoAvailability(): Promise<State> {
  try {
    return (await chromeModel()?.availability(languages)) ?? "unavailable";
  } catch {
    return "unavailable";
  }
}

// Only a deliberate click can initiate Chrome's model download.
export async function prepareNano(
  signal: AbortSignal,
  progress: (percent: number) => void,
) {
  const api = chromeModel();
  if (!api) throw new Error("Chrome Prompt API unavailable");
  const session = await api.create({
    ...languages,
    signal,
    monitor(target) {
      target.addEventListener("downloadprogress", (event) => {
        if (!signal.aborted)
          progress(Math.round((event as ProgressEvent).loaded * 100));
      });
    },
  });
  session.destroy();
}

export async function runNano(
  input: AnalyzeInput,
  signal: AbortSignal,
  api = chromeModel(),
): Promise<AnalysisResponse> {
  if (!api || (await api.availability(languages)) !== "available")
    throw new Error("Model unavailable");
  const resumeText = await readResumeText(input);
  signal.throwIfAborted();
  const output = await analyzeResume(
    {
      resumeText,
      jobDescription: input.jobDescription,
      promptVersion: input.promptVersion,
    },
    {
      name: "Gemini Nano · on device",
      async generate({ system, user, responseSchema }) {
        signal.throwIfAborted();
        const session = await api.create({
          ...languages,
          signal,
          initialPrompts: [{ role: "system", content: system }],
        });
        try {
          return await session.prompt(user, {
            responseConstraint: responseSchema,
            signal,
          });
        } finally {
          session.destroy();
        }
      },
    },
  );
  return {
    success: true,
    data: output.data,
    metadata: {
      ...output.metadata,
      promptVersion: input.promptVersion,
      inputType: input.kind,
    },
  };
}
