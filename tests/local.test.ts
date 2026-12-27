import { expect, it } from "vitest";
import { compareTerms } from "@/lib/client/local";

it("counts distinct terms and preserves technical punctuation", () => {
  const r = compareTerms("C++, CI/CD, Python.", "Java, C++ and CI/CD. Java.");
  expect(r.matched.sort()).toEqual(["c++", "ci/cd"]);
  expect(r.missing).toEqual(["java"]);
  expect(r.score).toBe(67);
});
it("matches whole terms only", () => {
  expect(compareTerms("JavaScript", "Java").score).toBe(0);
});
it("avoids a misleading numeric score when no terms qualify", () => {
  expect(compareTerms("", "the job").score).toBeNull();
});

import { compareLocal } from "@/lib/client/local";
import { makeDocx, makePdf } from "./fixtures/make-docs";
import { JSDOM } from "jsdom";
import { vi } from "vitest";

it("compares the same synthetic resume as PDF, DOCX and pasted text", async () => {
  const resumeText =
    "Built a Python application and maintained SQL data pipelines for the sales team.";
  const base = {
    jobDescription: "Python SQL Docker",
    promptVersion: "v2" as const,
  };
  const expected = await compareLocal({ ...base, kind: "text", resumeText });
  expect(expected.score).toBe(67);
  const dom = new JSDOM();
  vi.stubGlobal("DOMParser", dom.window.DOMParser);
  try {
    for (const [name, bytes] of [
      ["resume.pdf", makePdf([[resumeText]])],
      ["resume.docx", await makeDocx([resumeText])],
    ] as const) {
      const file = new File([new Uint8Array(bytes)], name);
      expect(await compareLocal({ ...base, kind: "file", file })).toEqual(
        expected,
      );
    }
  } finally {
    vi.unstubAllGlobals();
    dom.window.close();
  }
});
