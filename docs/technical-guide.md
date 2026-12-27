# JobWorthy technical guide

[← Project home](../README.md) · [Deployment](#production-on-vercel) · [Input formats](#input-formats) · [Server API](#server-api) · [Privacy](#privacy) · [Tests](#tests)

## Production on Vercel

Vercel deploys the `main` branch to [ai-powered-job-assistant-pink.vercel.app](https://ai-powered-job-assistant-pink.vercel.app/). The default configuration processes resumes in the browser without a cloud API key.

- **On-device AI** uses [Gemini Nano](https://developer.chrome.com/docs/ai/prompt-api) on supported desktop Chrome installations for English-language feedback, a match score and suggested rewrites. Choosing **Enable Gemini Nano** may start a download of several GB. Chrome manages model availability and storage.
- **Keyword comparison** works without the model. It shows the percentage of distinct recognized skill phrases from the job description found in the resume. If no skills are recognized, it uses longer keywords. Coverage measures wording overlap and cannot predict hiring outcomes.

### Deploy from GitHub

Import the repository into Vercel with the Next.js preset, Node.js 24 and the default project root. Use `main` as the production branch and leave the environment variables empty. Server-side inference is disabled by default on Vercel, even if the team has a shared key. In this mode `POST /api/analyze` returns HTTP 503 by design.

To test the production configuration locally after installing dependencies, run `VERCEL=1 npm run build` followed by `VERCEL=1 npm start`.

### Separate static demo

The earlier [ChatGPT Sites demo](https://jobworthy.deftbun256.chatgpt.site/) supports keyword comparison only. It updates separately from Vercel. To reproduce it after `npm ci`, run `node scripts/export-local.mjs`. The script uses a temporary copy, excludes the API route and sets `NEXT_PUBLIC_LOCAL_ONLY=1` for that build. Deploy the contents of `out/`, including the Next.js route data and assets.

## Optional server-side Next.js edition

The optional server edition is separate from the zero-cost deployment. On Vercel it requires explicitly setting `JOBWORTHY_CLOUD_AI=1` as well as a server key and redeploying. Google usage can be billable. Review [Google’s terms](https://ai.google.dev/gemini-api/terms) before use, including regional and age restrictions. Never send personal, confidential or sensitive information to unpaid Google API services. Keep `GEMINI_API_KEY` in server secrets and leave `NEXT_PUBLIC_LOCAL_ONLY` unset. Configure provider quotas and request limits before exposing paid analysis publicly.

## Project background

JobWorthy began as a resume analysis project for SCSE4041 Prompt Engineering at Bennett University.

- **Milestone 1:** Gemini analysis engine — versioned prompts, provisional rubric, structured output, anti-fabrication checks.
- **Milestone 2:** PDF/DOCX resume upload, extraction and preprocessing.
- **Milestone 3:** Web app: landing page (`/`), analysis workspace (`/analyze`), results dashboard (`/results`).
- **Milestone 4:** Evaluation framework: 25 synthetic cases, prompt (V0/V1/V2) and model (Gemini/GPT) comparison, metrics and reports. See [`evaluation/README.md`](../evaluation/README.md).

**Cost warning** · Only the validation command runs offline. The other two commands make live provider calls and can incur charges.

```bash
npm run evaluate:validate                              # dataset check, no API calls
npm run evaluate -- --preset smoke                     # 6 real Gemini calls
npm run evaluate -- --preset prompt-comparison --yes   # RQ1, 75 calls
```

## How scoring works

Keyword comparison counts each recognized phrase once. When no known phrases occur in the job description, the app uses longer keywords and excludes common filler words. If no terms qualify, the report shows **No terms found**.

Gemini Nano and the optional server model use a separate [provisional rubric](../lib/scoring/rubric.ts). The application validates the model output, checks supporting evidence and recomputes the total.

| Criterion | Points |
| --- | ---: |
| Technical skills | 40 |
| Experience and projects | 25 |
| Education and qualifications | 15 |
| Role responsibilities | 15 |
| Additional strengths | 5 |

## Frontend

- Next.js App Router, Tailwind CSS v4 (design tokens in `app/globals.css`, light and dark), Lucide icons. No component framework.
- In the server edition the workspace calls the real `POST /api/analyze`, using multipart for file uploads (with real upload progress) or JSON for pasted text. The response is validated with the same Zod schema before anything is rendered.
- Loader steps are **illustrative** and run on a timer. The server can make a corrective retry if a response fails validation.
- Results live in React context **in memory only**. Nothing goes to localStorage or sessionStorage, and a refresh clears them.
- "Save as PDF" uses the browser's print dialog with a print stylesheet, so there is no PDF library.
- Original bullets are not shown next to rewrites, because the API deliberately doesn't return resume text.

## Local setup

Use Node.js 24. For on-device analysis and keyword comparison, leave `GEMINI_API_KEY` unset.

```bash
npm ci
npm run dev  # http://localhost:3000
```

For the optional server edition, copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`. Keep `.env.local` out of Git.

| Variable | Required | Default |
|---|---|---|
| `GEMINI_API_KEY` | server edition only | — |
| `GEMINI_MODEL` | no | `gemini-3.5-flash-lite` |
| `GEMINI_TIMEOUT_MS` | no | `120000` |
| `GEMINI_THINKING_LEVEL` | no | `LOW` |
| `OPENAI_API_KEY` | evaluation only | — |
| `OPENAI_MODEL` | evaluation only | `gpt-4.1-mini` |

## Input formats
| Input | Formats | Limits |
|---|---|---|
| Resume (upload) | PDF (`.pdf`), Word (`.docx`) | 5 MB file, max 20 PDF pages, extracted text 50–20,000 chars |
| Resume (pasted) | plain text | 50–20,000 chars |
| Job description | pasted text | 50–15,000 chars |

Not supported: `.doc`, images, scanned PDFs (no OCR), password-protected files.

## Server API

`POST /api/analyze` requires the optional server configuration. The Vercel deployment uses browser analysis by default.

### Text input (`application/json`)
```json
{
  "resumeText": "Built a React dashboard with TypeScript and wrote tests using Vitest.",
  "jobDescription": "Build accessible React interfaces with TypeScript and maintain automated tests.",
  "promptVersion": "v2"
}
```

### File upload (`multipart/form-data`)
| Field | Type | Required |
|---|---|---|
| `resume` | PDF or DOCX file | yes |
| `jobDescription` | text | yes |
| `promptVersion` | `v0` \| `v1` \| `v2` | no (default `v2`) |

```bash
curl -X POST http://localhost:3000/api/analyze \
  -F "resume=@resume.pdf;type=application/pdf" \
  -F "jobDescription=<jd.txt" \
  -F "promptVersion=v2"
```

### Response shape (abbreviated)
```json
{
  "success": true,
  "data": { "matched_skills": [], "missing_skills": [], "rewritten_bullets": [], "match_score": 0, "reasons": {} },
  "metadata": { "model": "gemini:...", "promptVersion": "v2", "inputType": "file", "attempts": 1,
                "missingRequired": [], "missingPreferred": [], "redactions": { "email": 1 }, "warnings": [] }
}
```

### Errors
| Status | Codes |
|---|---|
| 400 | `INVALID_INPUT` (bad JSON/form fields, invalid job description) |
| 413 | `FILE_TOO_LARGE`, `PAYLOAD_TOO_LARGE` |
| 415 | `UNSUPPORTED_FILE_TYPE`, `FILE_TYPE_MISMATCH` |
| 422 | `EMPTY_DOCUMENT`, `SCANNED_PDF`, `PASSWORD_PROTECTED`, `CORRUPTED_DOCUMENT`, `EXTRACTION_FAILED`, `TEXT_TOO_LONG` |
| 500 | `CONFIG_ERROR` |
| 503 | `CONFIG_ERROR` when Vercel disables server analysis |
| 502 / 504 | `MODEL_ERROR`, `INVALID_MODEL_OUTPUT` / `MODEL_TIMEOUT` |

No stack traces, provider errors or API keys are ever returned.

## Document extraction

The browser reads PDF text with the shared PDF extractor. For DOCX files, it reads paragraphs from `word/document.xml` using JSZip and the browser DOM parser. See [the client implementation](../lib/client/local.ts).

### Optional server pipeline

```
upload → size cap (streamed, 5 MB) → form-shape check → JD validation
       → type detection from file bytes (%PDF- / ZIP containing word/document.xml)
         + extension and declared MIME must agree
       → PDF (unpdf / pdf.js) or DOCX (mammoth) extraction, in memory
       → normalization (whitespace, bullet glyphs, blank lines)
       → content validation (empty / too long)
       → analyzeResume(): anonymization → prompt → Gemini → validation   ← same engine as text input
```
- **PDF:** text from every page; lines and paragraph breaks rebuilt from text positions. Pages with no text but with images → `SCANNED_PDF`. pdf.js is run with logging off; this build contains no `eval` paths.
- **DOCX:** mammoth semantic HTML → text, keeping headings, paragraphs, list bullets (`- `) and table rows. Images are dropped; macros and embedded objects are never executed. The ZIP directory is checked first (≤ 50 MB uncompressed, ≤ 2000 entries) to refuse zip bombs. Encrypted DOCX → `PASSWORD_PROTECTED`.

## Privacy

In the default Vercel setup, the resume and posting stay in the browser. The optional server edition sends these inputs to the application server, which attempts to redact personal information before contacting the model provider. Redaction can miss sensitive details.

- Uploaded files and extracted text stay **in memory only**. The application uses no temporary files or database for these inputs.
- Before model requests, the app attempts to redact emails, phone numbers (Indian `+91` and other 10–13 digit formats), profile URLs (LinkedIn, GitHub, etc.), labelled contact lines, Aadhaar/PAN patterns, DOB/address/parents' names lines, and the candidate's name.
- Name detection uses the first line or a `Name:` label, and only redacts that name (in its original, Title-case and UPPER-case forms). It skips lines that look like headings or tech terms (e.g. "Spring Boot"). It is **not** applied to job descriptions, so company names survive.
- Logs contain error codes only, never document content.

**Limitations:** PII detection is heuristic and not guaranteed. Missed cases can include unlabelled street addresses, names that are not on the first line or labelled (e.g. referees), unusual ID formats and identifiers inside images.

## Known extraction limitations
- No OCR: scanned or image-only PDFs are rejected with a message to paste the text instead.
- Multi-column PDF layouts may interleave columns, because text is read in the PDF's content order.
- Text in DOCX headers, footers and text boxes may be missed (mammoth reads the main body).
- Unusual PDF fonts without a Unicode map can produce garbled characters.
- Legacy `.doc` files are not supported.

## Tests
```bash
npm run typecheck
npm test        # Vitest: engine, extraction, API (Gemini mocked) + frontend (jsdom, API mocked)
```

## Repository layout
- `app/` — pages (`/`, `/analyze`, `/results`) and `api/analyze/route.ts` (JSON + multipart)
- `components/` — `landing/`, `analyze/` (ResumeUploader, JobDescriptionEditor, AnalysisOptions, AnalyzeButton, AnalysisLoader), `results/` (MatchScoreCard, ScoreBreakdown, SkillTag, SkillAnalysis, RewrittenBulletCard, DetailedFeedback, ResultsHeader), `ui/`
- `lib/client/` — keyword comparison, Gemini Nano, browser API client, input validation and score bands
- `lib/api/` — capped body reading, multipart parsing, HTTP error mapping
- `lib/documents/` — type detection, ZIP inspection, PDF/DOCX extraction, `processDocument()`
- `lib/preprocessing/` — normalization, anonymization, shared tech-term lexicon
- `lib/ai/` — Gemini client + `analyzeResume()` orchestrator
- `lib/prompts/` — `v0` baseline, `v1` role + rubric, `v2` default (few-shot + anti-fabrication)
- `lib/scoring/` — **provisional** rubric (40/25/15/15/5) and score validation
- `lib/validation/` — Zod schemas, grounding (anti-fabrication) heuristics
- `evaluation/fixtures/`, `tests/` — synthetic data only

The grounding checks are heuristics (new numbers, new tech terms, inflated verbs, unquoted evidence). Always verify the generated claims against the original resume.
