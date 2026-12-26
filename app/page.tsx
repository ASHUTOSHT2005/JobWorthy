import Link from "next/link";
import { Onest } from "next/font/google";
import { ArrowUpRight, Plus } from "lucide-react";
import s from "./baseline.module.css";

const onest = Onest({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const steps = [
  [
    "Bring your resume",
    "Upload a text-based PDF or DOCX up to 5 MB, or paste your resume. For a scanned PDF, paste the text instead.",
  ],
  [
    "Add the job description",
    "Paste the responsibilities and qualifications from the listing. Include preferred skills so you can tell them apart from requirements.",
  ],
  [
    "Review your match",
    "Check the score breakdown, compare matched and missing skills, and verify each suggested rewrite against your experience.",
  ],
];

function Start() {
  return (
    <Link className={s.start} href="/analyze">
      Analyze resume <ArrowUpRight aria-hidden size={20} />
    </Link>
  );
}

export default function LandingPage() {
  return (
    <div className={onest.className + " " + s.page}>
      <section className={s.hero}>
        <h1>
          {["Find", "your", "fit"].map((word) => (
            <span key={word}>
              <span>{word}</span>{" "}
            </span>
          ))}
        </h1>
        <div className={s.stack} aria-hidden="true">
          <div className={s.paper}>
            JOB DESCRIPTION
            <hr />
            Product designer
            <hr />
            01 &nbsp; Responsibilities
            <hr />
            02 &nbsp; Qualifications
          </div>
          <div className={s.paper}>
            RESUME
            <hr />
            Alex Morgan
            <hr />
            <small>Experience</small>
            <i />
            <i />
            <i />
            <small>Skills</small>
            <i />
            <i />
          </div>
        </div>
        <div className={s.bottom}>
          <div>
            <p>
              See how your resume matches a job description and where to make
              each bullet more specific.
            </p>
            <Start />
          </div>
          <a className={s.glass} href="#example">
            <span>
              Sample report
              <br />
              <strong>Product designer</strong>
            </span>
            <span className={s.score}>
              82<small>/100</small>
            </span>
          </a>
        </div>
      </section>
      <section className={s.steps} id="how-it-works">
        <h2>How it works</h2>
        {steps.map(([title, body], i) => (
          <details key={title} open={i === 0}>
            <summary>
              <small>0{i + 1}</small>
              {title}
              <Plus aria-hidden />
            </summary>
            <p>{body}</p>
          </details>
        ))}
      </section>
      <section className={s.example} id="example">
        <h2>
          One project.
          <br />
          Two drafts.
        </h2>
        <p>Sample report · Product designer · 82/100</p>
        <div className={s.cards}>
          <article>
            <small>Original bullet</small>
            <p>
              Made a checkout prototype in Figma and tested it with five
              shoppers.
            </p>
          </article>
          <article>
            <small>Suggested rewrite</small>
            <p>
              Designed a checkout prototype in Figma and ran usability tests
              with five shoppers.
            </p>
          </article>
        </div>
      </section>
      <dl className={s.band}>
        {[
          "2|Upload formats",
          "5 MB|File size limit",
          "5|Scoring criteria",
          "100|Possible points",
        ].map((item) => {
          const [value, label] = item.split("|");
          return (
            <div key={item}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          );
        })}
      </dl>
      <section className={s.privacy} id="privacy">
        <h2>Before you upload</h2>
        <p>
          JobWorthy sends text to Gemini for analysis after attempting to remove
          personal details. Remove sensitive information yourself first. Results
          clear on refresh, so save a PDF if you want a copy.
        </p>
        <Start />
      </section>
    </div>
  );
}
