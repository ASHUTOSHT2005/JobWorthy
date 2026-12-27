import { TECH_TERMS } from "@/lib/preprocessing/tech-terms";
import type { AnalyzeInput } from "./analyze-api";

export const localMode = process.env.NEXT_PUBLIC_LOCAL_ONLY === "1";
const vocabulary = [
  ...new Set([
    ...TECH_TERMS,
    "excel",
    "powerpoint",
    "figma",
    "sales",
    "marketing",
    "accounting",
    "communication",
    "project management",
    "product management",
    "customer service",
    "leadership",
    "research",
    "writing",
    "data analysis",
    "design",
    "prototyping",
    "budgeting",
    "negotiation",
    "agile",
    "scrum",
    "seo",
    "crm",
    "salesforce",
    "recruitment",
    "testing",
    "analytics",
    "collaboration",
    "teamwork",
    "presentation",
    "operations",
    "planning",
  ]),
];
const words = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKC")
    .replace(/\.(?!\w)/g, " ")
    .match(/[\p{L}\p{N}+#.]+/gu) ?? [];
const phrase = (s: string) => " " + words(s).join(" ") + " ";

export function compareTerms(resume: string, job: string) {
  const jd = phrase(job),
    source = phrase(resume);
  const terms = vocabulary.filter((t) => jd.includes(phrase(t)));
  const skills = terms.length > 0;
  const selected = skills
    ? terms
    : [
        ...new Set(
          words(job).filter(
            (w) =>
              w.length >= 5 &&
              !/^(about|their|should|would|working|experience|including|years|required|preferred|position|candidate|responsibilities|skills|other|looking|requirements|within|ability|strong|using|across|ideal|please|apply|relevant)$/.test(
                w,
              ),
          ),
        ),
      ];
  const matched = selected.filter((t) => source.includes(phrase(t)));
  const missing = selected.filter((t) => !source.includes(phrase(t)));
  return {
    matched,
    missing,
    skills,
    score: selected.length
      ? Math.round((100 * matched.length) / selected.length)
      : null,
  };
}
export type Comparison = ReturnType<typeof compareTerms>;

export async function readResumeText(input: AnalyzeInput) {
  let text: string;
  if (input.kind === "text") text = input.resumeText;
  else {
    const bytes = await input.file.arrayBuffer();
    if (input.file.name.toLowerCase().endsWith(".pdf")) {
      const { extractPdfText } = await import("@/lib/documents/extract-pdf");
      text = (await extractPdfText(new Uint8Array(bytes))).text;
    } else {
      const zip = await (await import("jszip")).default.loadAsync(bytes);
      const entry = zip.file("word/document.xml");
      if (!entry) throw new Error("Invalid DOCX");
      const xml = new DOMParser().parseFromString(
        await entry.async("string"),
        "application/xml",
      );
      text = Array.from(
        xml.getElementsByTagNameNS("*", "p"),
        (p) => p.textContent,
      ).join("\n");
    }
  }
  if (text.trim().length < 50 || text.length > 20000)
    throw new Error("Unsupported text length");
  return text;
}

export async function compareLocal(input: AnalyzeInput) {
  return compareTerms(await readResumeText(input), input.jobDescription);
}
