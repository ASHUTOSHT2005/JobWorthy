import { afterEach, describe, expect, it, vi } from "vitest";
import { runNano } from "@/lib/client/gemini-nano";
import { needsOnDeviceAI } from "@/lib/ai/device-policy";
import { POST } from "@/app/api/analyze/route";
import { goodAnalysis, jds, resumes } from "./helpers";

const input = {
  kind: "text",
  resumeText: resumes.strong_fullstack,
  jobDescription: jds.fullstack_required_preferred,
  promptVersion: "v2",
} as const;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("on-device Gemini", () => {
  it("blocks cloud use on Vercel even if the team has a shared API key", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("JOBWORTHY_CLOUD_AI", undefined);
    vi.stubEnv("GEMINI_API_KEY", "unused-example");
    expect(needsOnDeviceAI()).toBe(true);
    const request = new Request("https://example.org/api/analyze", {
      method: "POST",
      body: JSON.stringify(input),
    });
    expect((await POST(request)).status).toBe(503);
    expect(request.bodyUsed).toBe(false);
    vi.stubEnv("JOBWORTHY_CLOUD_AI", "1");
    expect(needsOnDeviceAI()).toBe(false);
  });
  it("uses the rubric and redaction checks without an API call, and releases each session", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("unexpected HTTP request"));
    const prompt = vi
      .fn()
      .mockResolvedValueOnce("not json")
      .mockResolvedValueOnce(JSON.stringify(goodAnalysis()));
    const destroy = vi.fn();
    const api = {
      availability: async () => "available" as const,
      create: vi.fn(async () => ({ prompt, destroy })),
    };
    const r = await runNano(input, new AbortController().signal, api);
    expect(r.data.match_score).toBe(89);
    expect(r.metadata.model).toMatch(/Gemini Nano/);
    expect(prompt.mock.calls[0]?.[0]).not.toContain("aarav.test@example.com");
    expect(
      prompt.mock.calls[0]?.[1].responseConstraint.properties,
    ).toHaveProperty("criteria");
    expect(destroy).toHaveBeenCalledTimes(2);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("does not automatically download a model or switch to cloud inference", async () => {
    const api = {
      availability: async () => "downloadable" as const,
      create: vi.fn(),
    };
    await expect(
      runNano(input, new AbortController().signal, api),
    ).rejects.toThrow(/unavailable/);
    expect(api.create).not.toHaveBeenCalled();
  });
  it("honors cancellation before creating a session", async () => {
    const api = {
      availability: async () => "available" as const,
      create: vi.fn(),
    };
    await expect(
      runNano(input, AbortSignal.abort(), api),
    ).rejects.toMatchObject({ name: "AbortError" });
    expect(api.create).not.toHaveBeenCalled();
  });
});
