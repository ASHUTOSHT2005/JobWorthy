import type { Comparison } from "@/lib/client/local";
import { Button } from "@/components/ui/button";
import { SkillTag } from "./skill-tag";

export function LocalReport({
  report,
  restart,
}: {
  report: Comparison;
  restart: () => void;
}) {
  const { score, matched, missing, skills } = report;
  return (
    <div className="jw mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="jw-banner">
        <p>On-device comparison</p>
        <h1>{score === null ? "No terms found" : score + "% coverage"}</h1>
        <p>
          {matched.length} of {matched.length + missing.length}{" "}
          {skills ? "recognized skill phrases" : "unique keywords"} in the job
          description appear in your resume.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {[matched, missing].map((list, i) => (
          <section className="jw-card" key={i}>
            <h2 className="mb-4 text-xl font-semibold">
              {i ? "Review these gaps" : "Found in both"} · {list.length}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {list.map((t) => (
                <SkillTag
                  key={t}
                  name={t}
                  tone={i ? "missing-preferred" : "matched"}
                />
              ))}
            </ul>
            {!list.length && <p>No terms in this group.</p>}
          </section>
        ))}
      </div>
      <section className="jw-card">
        <h2 className="mb-3 text-xl font-semibold">What to do next</h2>
        <p>
          {score === null
            ? "Include more detail about the role and its requirements."
            : missing.length
              ? "Review the missing terms against the posting. If you have relevant experience, describe a specific project and its outcome. Only include skills you actually used."
              : "Support the skills you listed with specific examples of your work and its impact."}
        </p>
        <p className="mt-4 text-sm text-fg-muted">
          {skills
            ? "We compare a fixed list of skill phrases."
            : "No known skills were found, so we compare longer keywords instead."}{" "}
          Each term counts once. This measures wording overlap only. It cannot
          assess experience, proficiency or hiring chances.
        </p>
      </section>
      <div className="no-print flex flex-wrap gap-3">
        <Button onClick={restart}>New analysis</Button>
        <Button variant="secondary" onClick={() => window.print()}>
          Save as PDF
        </Button>
      </div>
    </div>
  );
}
