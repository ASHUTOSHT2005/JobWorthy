<h1 align="center">
  <a href="https://ai-powered-job-assistant-pink.vercel.app/"><img src="docs/assets/jobworthy.webp" alt="JobWorthy — Find your fit. See which skills match." width="100%"></a>
</h1>

<p align="center">
  <strong><a href="https://ai-powered-job-assistant-pink.vercel.app/analyze">Analyze&nbsp;a&nbsp;resume</a></strong>
  &nbsp; · &nbsp; <a href="#sample-report">Sample&nbsp;report</a>
  &nbsp; · &nbsp; <a href="#quick-start">Quick&nbsp;start</a>
  &nbsp; · &nbsp; <a href="docs/technical-guide.md">Technical&nbsp;guide</a>
</p>

**JobWorthy** helps you tailor a resume to a specific role. See which skills you already mention, spot gaps in the wording, and decide where a concrete project example would help. The [live app](https://ai-powered-job-assistant-pink.vercel.app/) processes your resume on your device.

## Try it in three steps

1. **Add your resume.** Paste text or choose a text-based PDF or DOCX file up to 5 MB.
2. **Paste the job description.** Include responsibilities, requirements and preferred skills.
3. **Review the report.** Check the suggestions against your experience. Use **Save as PDF** to keep a copy. Refreshing clears the results.

| Mode | What you get |
| --- | --- |
| **Keywords** | Shared terms, missing phrases and coverage in any modern browser. |
| **Gemini Nano** | A score breakdown, reasons and suggested bullet rewrites in English on supported Chrome desktops. |

<details>
<summary><strong>Can I use Gemini Nano on my device?</strong></summary>

Open the [analyzer](https://ai-powered-job-assistant-pink.vercel.app/analyze) in desktop Chrome. JobWorthy checks whether Chrome offers its [built-in model](https://developer.chrome.com/docs/ai/prompt-api). Choosing **Enable Gemini Nano** can start a download of several GB. If the model is unavailable, you can still compare keywords.

</details>

## Sample report

This sample resume mentions **9 of 13** recognized skill phrases, giving it **69% coverage**. Each phrase counts once. Coverage measures wording overlap and cannot predict hiring outcomes.

[![JobWorthy keyword report showing nine matching phrases and four gaps, including SQL and AWS](docs/assets/report.webp)](docs/assets/report.webp)

**What would you change?** The resume mentions PostgreSQL, but the posting also asks for SQL. If you wrote SQL queries, describe what those queries did in your project. Only include skills you actually used.

<details>
<summary><strong>View the landing page</strong></summary>

[![JobWorthy homepage with the Find your fit banner and Analyze resume button](docs/assets/home.webp)](https://ai-powered-job-assistant-pink.vercel.app/)

</details>

## Quick start

Use **Node.js 24** and npm. The default setup needs no API key.

```bash
git clone https://github.com/ASHUTOSHT2005/JobWorthy.git
cd JobWorthy
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For on-device analysis, leave `GEMINI_API_KEY` unset.

<details>
<summary><strong>Run checks and build for production</strong></summary>

```bash
npm run typecheck
npm run lint
npm test
npm run evaluate:validate
npm run build
```

The tests use simulated model responses. Dataset validation runs without provider calls. See the [evaluation guide](evaluation/README.md) before running live comparisons, which can incur charges.

</details>

## Inside JobWorthy

**Next.js · TypeScript · Tailwind CSS · Zod · Vitest · Vercel**

| Explore | Start here |
| --- | --- |
| Browser analysis | [Document parsing and keyword matching](lib/client/local.ts) · [Gemini Nano integration](lib/client/gemini-nano.ts) |
| AI feedback | [Prompts](lib/prompts/) · [Scoring rubric](lib/scoring/rubric.ts) · [Evidence checks](lib/validation/grounding.ts) |
| Testing and deployment | [Evaluation guide](evaluation/README.md) · [Deployment, privacy and optional API](docs/technical-guide.md) |

---

<p align="center">
  <strong>Bennett University</strong> &nbsp;·&nbsp; SCSE4041 Prompt Engineering<br>
  <a href="https://ai-powered-job-assistant-pink.vercel.app/">Open JobWorthy</a>
</p>
